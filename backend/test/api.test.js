import nodemailer from 'nodemailer';
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { once } from 'node:events';
import { MongoMemoryReplSet } from 'mongodb-memory-server-core';
import { connect } from '../src/database.js';
import { app } from '../src/app.js';
import { nearbyEquipment } from '../src/controllers/chat.controller.js';

const outbox = [];
const transport = nodemailer.createTransport({ jsonTransport: true });
const lastCode = () => outbox.at(-1).text.match(/\b\d{6}\b/)[0];
let clientId = 0;
let mongo, db, server, url;
before(async () => {
    for (const key of ['TWILIO_ACCOUNT_SID', 'EMAIL_USER', 'GEMINI_API_KEY'])
        delete process.env[key];
    mongo = await MongoMemoryReplSet.create({ replSet: { count: 1 } });
    db = await connect(mongo.getUri('integration'));
    app.locals.db = db;
    app.set('trust proxy', 'loopback');
    app.locals.mailer = {
        async sendMail(message) {
            const result = await transport.sendMail(message);
            outbox.push(JSON.parse(result.message));
        },
    };
    server = app.listen(0, '127.0.0.1');
    await once(server, 'listening');
    url = 'http://127.0.0.1:' + server.address().port + '/api/v1/';
});
after(async () => {
    server?.close();
    await db?.client.close();
    await mongo?.stop();
});
function client(prefix = 'store/') {
    let cookie = '';
    const ip = '192.0.2.' + ++clientId;
    const call = async (path, method = 'GET', body, status = 200) => {
        if (path === 'register' && status === 201) {
            const { challengeId } = await call(path, method, body, 202);
            return call(
                'verify-registration',
                'POST',
                { email: body.email, challengeId, code: lastCode() },
                201
            );
        }
        const response = await fetch(url + prefix + path, {
            method,
            headers: {
                cookie,
                'x-forwarded-for': ip,
                'content-type': 'application/json',
            },
            body: JSON.stringify(body),
        });
        const data = await response.json();
        if (status !== null)
            assert.equal(
                response.status,
                status,
                path + ' ' + JSON.stringify(data)
            );
        if (response.headers.has('set-cookie'))
            cookie = response.headers.get('set-cookie').split(';')[0];
        return status === null ? response.status : data;
    };
    return call;
}
const credentials = {
    email: 'user@test.com',
    password: 'longpassword',
    full_name: 'Test',
    phone: '+91 98765 43210',
    account_type: 'farmer',
};
async function account(name, type) {
    const api = client();
    await api(
        'register',
        'POST',
        {
            ...credentials,
            email: name + '@test.com',
            account_type: type ? 'business' : 'farmer',
            business_type: type,
        },
        201
    );
    return api;
}
test('auth, logout, portal separation and validation', async () => {
    const api = client();
    await api('me', 'GET', undefined, 401);
    await api('register', 'POST', { ...credentials, password: 'a' }, 400);
    const user = await api('register', 'POST', credentials, 201);
    assert.equal(user.hash, undefined);
    assert.equal((await api('me')).id, user.id);
    await api('register', 'POST', credentials, 409);
    await api('products', 'POST', {}, 403);
    await api('logout', 'POST');
    await api('me', 'GET', undefined, 401);
    await api(
        'login',
        'POST',
        { ...credentials, password: 'wrongpassword' },
        401
    );
    assert.equal((await api('login', 'POST', credentials)).id, user.id);
    await client('crop/')('login', 'POST', credentials, 401);
});
const product = {
    title: 'Seeds',
    category: 'seeds',
    price: 99.25,
    stock_quantity: 2,
};
test('wishlist, stock, checkout, seller ownership, cancellation and reorder', async () => {
    const seller = await account('shop', 'store'),
        buyer = await account('buyer'),
        other = await account('other', 'store');
    const { id } = await seller('products', 'POST', product, 201);
    await other('products/' + id, 'PATCH', { price: 1 }, 404);
    await buyer('wishlist', 'POST', { product_id: id });
    assert.equal((await buyer('wishlist'))[0].product.title, 'Seeds');
    assert.equal((await buyer('stats')).wishlist, 1);
    const item = await buyer('cart', 'POST', {
        product_id: id,
        quantity: 1,
        move: true,
    });
    assert.equal((await buyer('wishlist')).length, 0);
    await buyer('cart/' + item.id, 'PATCH', { quantity: 2 });
    await buyer('cart', 'POST', { product_id: id, quantity: 1 }, 409);
    const [order] = await buyer('checkout', 'POST', { total_amount: 1 }, 201);
    assert.equal(order.total_amount, 297.5);
    assert.deepEqual(await buyer('stats'), {
        orders: 1,
        wishlist: 0,
        cart: 0,
        bookings: 0,
    });
    assert.deepEqual(await seller('stats'), {
        products: 1,
        orders: 1,
        pending: 1,
    });
    assert.equal((await other('stats')).orders, 0);
    assert.equal((await buyer('orders'))[0].items[0].quantity, 2);
    assert.equal((await buyer('cart')).length, 0);
    assert.equal((await seller('sales'))[0].order.id, order.id);
    await other('sales/' + order.id, 'PATCH', { status: 'cancelled' }, 404);
    await seller('sales/' + order.id, 'PATCH', { status: 'cancelled' });
    await seller('sales/' + order.id, 'PATCH', { status: 'cancelled' });
    assert.equal((await buyer('products/' + id)).stock_quantity, 2);
    await buyer('orders/' + order.id + '/reorder', 'POST');
    assert.equal((await buyer('cart'))[0].quantity, 2);
    await seller('products/' + id, 'DELETE');
    assert.equal((await buyer('cart')).length, 0);
});
test('two checkouts cannot buy the last item', async () => {
    const seller = await account('stock', 'store'),
        a = await account('a'),
        b = await account('b');
    const { id } = await seller(
        'products',
        'POST',
        { ...product, stock_quantity: 1 },
        201
    );
    for (const api of [a, b])
        await api('cart', 'POST', { product_id: id, quantity: 1 });
    const results = await Promise.all(
        [a, b].map((api) => api('checkout', 'POST', {}, null))
    );
    assert.deepEqual(results.sort(), [201, 409]);
    assert.equal((await seller('products/' + id)).stock_quantity, 0);
    assert.equal((await seller('sales')).length, 1);
});
test('nearby equipment, exclusive booking, schedule privacy', async () => {
    const owner = await account('owner', 'tractor'),
        renter = await account('renter'),
        other = await account('observer');
    const { id } = await owner(
        'equipment',
        'POST',
        {
            type: 'tractor',
            title: 'Tractor',
            lat: 25,
            lng: 85,
            rate_per_hour: 500,
        },
        201
    );
    assert.equal((await nearbyEquipment(db, 25, 85))[0].id, id);
    assert.equal(
        (await nearbyEquipment(db, 25, 85, { max_price: 100 })).length,
        0
    );
    const start = Date.now() + 3600000;
    const slot = {
        equipment_id: id,
        start_time: new Date(start).toISOString(),
        end_time: new Date(start + 3600000).toISOString(),
    };
    const results = await Promise.all(
        [1, 2].map(() => renter('bookings', 'POST', slot, null))
    );
    assert.deepEqual(results.sort(), [201, 409]);
    assert.equal((await owner('bookings?mine=true'))[0].total_cost, 500);
    assert.equal((await other('bookings'))[0].renter_id, undefined);
    assert.deepEqual(await owner('stats'), {
        equipment: 1,
        bookings: 1,
        upcoming: 1,
    });
    assert.equal((await renter('stats')).bookings, 1);
    assert.equal((await other('stats')).bookings, 0);
    await owner('equipment/' + id, 'DELETE', undefined, 409);
});
test('crop listings, competing sales and server-side values', async (t) => {
    const buyer = client('crop/');
    const farmer = await account('farmer');
    const business = await account('supplies', 'store');
    await business('crops/listings', 'GET', undefined, 403);
    await client()('crops/listings', 'GET', undefined, 401);
    await buyer(
        'register',
        'POST',
        { ...credentials, role: 'store_owner' },
        201
    );
    await client('crop/')(
        'register',
        'POST',
        { ...credentials, email: 'farmer@test.com', role: 'farmer' },
        400
    );
    await buyer('requests', 'POST', {}, 403);
    const rate = (await buyer('rates')).find((r) => r.crop_name === 'Wheat');
    await farmer('crops/listings', 'POST', {}, 403);
    const offer = {
        crop_id: rate.id,
        offered_price_per_kg: 30,
        required_weight_kg: 10,
    };
    const store_location = { lat: 25, lng: 85, label: 'Merchant store' };
    const farm_location = { lat: 26, lng: 85, label: 'Pickup gate' };
    await buyer('listings', 'POST', offer, 400);
    const { id } = await buyer(
        'listings',
        'POST',
        { ...offer, store_location },
        201
    );
    const merchant = client('crop/');
    await merchant(
        'register',
        'POST',
        { ...credentials, email: 'merchant@test.com' },
        201
    );
    const other = await account('otherfarmer');
    const body = {
        listing_id: id,
        sold_weight_kg: 7,
        farm_location,
        distance_km: 0,
        status: 'approved',
        total_earnings: 1,
    };
    await farmer('crops/transactions', 'POST', body, 404);
    await farmer(
        'crops/requests',
        'POST',
        { ...body, farm_location: { ...farm_location, lat: 91 } },
        400
    );
    const pending = await farmer('crops/requests', 'POST', body, 201);
    assert.equal(pending.status, 'pending');
    assert.equal(pending.distance_km, 111.2);
    await farmer('crops/requests', 'POST', body, 409);
    assert.equal((await farmer('crops/listings'))[0].required_weight_kg, 10);
    assert.deepEqual(await buyer('transactions'), []);
    assert.deepEqual(await farmer('crops/transactions'), []);
    assert.deepEqual(await other('crops/requests'), []);
    assert.deepEqual(await merchant('requests'), []);
    assert.deepEqual((await buyer('requests'))[0].farm_location, farm_location);
    const decide = (r) => 'requests/' + r.id + '/decision';
    const approve = { status: 'approved' };
    await merchant(decide(pending), 'POST', approve, 409);
    await farmer('crops/' + decide(pending), 'POST', approve, 403);
    await buyer(decide(pending), 'POST', { status: 'declined' });
    assert.equal((await farmer('crops/requests'))[0].status, 'declined');
    await buyer(decide(pending), 'POST', approve, 409);
    const requests = await Promise.all(
        [farmer, other].map((f) => f('crops/requests', 'POST', body, 201))
    );
    const results = await Promise.all(
        requests.map((r) => buyer(decide(r), 'POST', approve, null))
    );
    assert.deepEqual([...results].sort(), [200, 409]);
    const winner = results.indexOf(200);
    await buyer(decide(requests[winner]), 'POST', approve, 409);
    assert.equal((await farmer('crops/listings'))[0].required_weight_kg, 3);
    const [sale] = await buyer('transactions');
    assert.equal(sale.total_earnings, 210);
    assert.equal(sale.msp_value, 159.25);
    assert.deepEqual(sale.farm_location, farm_location);
    assert.equal(sale.farmer_id, requests[winner].farmer_id);
    assert.equal(
        (await buyer('requests')).find((r) => r.id === requests[1 - winner].id)
            .status,
        'expired'
    );
    const last = await farmer(
        'crops/requests',
        'POST',
        { ...body, sold_weight_kg: 1 },
        201
    );
    const close = 'listings/' + id + '/close';
    const remaining = { required_weight_kg: 3 };
    await farmer('crops/' + close, 'POST', remaining, 403);
    await merchant(close, 'POST', remaining, 409);
    await buyer(close, 'POST', { required_weight_kg: 10 }, 409);
    assert.equal((await buyer(close, 'POST', remaining)).is_active, false);
    assert.deepEqual(await farmer('crops/listings'), []);
    await buyer(decide(last), 'POST', approve, 409);
    assert.equal((await buyer('transactions')).length, 1);
    assert.equal((await buyer('transactions'))[0].id, sale.id);
    await t.test(
        'existing requirements accept a store location once, from their merchant only',
        async () => {
            const owner = buyer,
                stranger = merchant;
            const user = await owner('me');
            const id = '91ade177-91bb-4f2d-8800-1007b2afec79';
            await db.collection('listings').insertOne({
                id,
                store_id: user.id,
                is_active: true,
                required_weight_kg: 2,
                offered_price_per_kg: 30,
                msp_rates: { crop_name: 'Rice', msp_per_kg: 22 },
            });
            const point = { label: 'Pickup road', lat: 25.5, lng: 84.1 };
            const body = {
                listing_id: id,
                sold_weight_kg: 2,
                farm_location: point,
            };
            await farmer('crops/requests', 'POST', body, 409);
            const path = 'listings/' + id + '/location';
            await stranger(path, 'POST', { store_location: point }, 409);
            await owner(path, 'POST', { store_location: point });
            await owner(path, 'POST', { store_location: point }, 409);
            const request = await farmer('crops/requests', 'POST', body, 201);
            assert.equal(request.distance_km, 0);
            await owner('requests/' + request.id + '/decision', 'POST', {
                status: 'approved',
            });
            assert.equal((await owner('listings'))[0].is_active, false);
            assert.equal(
                (await farmer('crops/transactions')).find(
                    (tx) => tx.listing_id === id
                ).total_earnings,
                60
            );
        }
    );
});
test('health, contact, MSP and unconfigured providers', async () => {
    const api = client('');
    assert.equal((await api('health')).ok, true);
    await api(
        'contact',
        'POST',
        {
            name: 'A',
            email: 'a@b.com',
            category: 'Other',
            subject: 'Test',
            message: 'Help',
        },
        201
    );
    assert.equal(await db.collection('contacts').countDocuments(), 1);
    assert.equal(
        (await api('msp-rate', 'POST', { crop: 'wheat' })).data
            .price_per_quintal,
        '₹2,275'
    );
    await api('msp-rate', 'POST', { crop: 'unknown' }, 404);
    await api('chat', 'POST', { message: 'test' }, 503);
    await api('advice', 'POST', { city: 'Patna', crop: 'Wheat' }, 503);
});

test('the environment template does not contain provider credentials', async () => {
    const { readFile } = await import('node:fs/promises');
    const { parse } = await import('dotenv');
    const example = parse(
        await readFile(new URL('../.env.example', import.meta.url))
    );
    for (const [key, value] of Object.entries(example)) {
        if (/^(GEMINI_|WEATHER_|TWILIO_|EMAIL_)/.test(key)) {
            assert.ok(!value, key + ' must be empty in .env.example');
        }
    }
});

test('advisory follows a conversation, uses weather and handles missing observations', async (t) => {
    const { GenerativeModel } = await import('@google/generative-ai');
    const { default: axios } = await import('axios');
    const api = client('');
    process.env.GEMINI_API_KEY = 'mock';
    process.env.WEATHER_API_KEY = 'mock';
    t.after(() => {
        delete process.env.GEMINI_API_KEY;
        delete process.env.WEATHER_API_KEY;
    });
    const field = { city: 'Patna', crop: 'wheat', stage: 'flowering' };
    const answer = {
        reply: 'Check the soil below the surface.',
        suggestions: ['How deep should I check?'],
    };
    const calls = [];
    const responses = [field, answer, field, answer, answer];
    t.mock.method(
        GenerativeModel.prototype,
        'generateContent',
        async (payload) => {
            calls.push(JSON.parse(payload));
            return {
                response: { text: () => JSON.stringify(responses.shift()) },
            };
        }
    );
    const weather = t.mock.method(axios, 'get', async () => ({
        data: {
            name: 'Patna',
            sys: { country: 'IN' },
            dt: 1700000000,
            main: { temp: 21, humidity: 60 },
            wind: { speed: 5 },
            weather: [{ description: 'clear sky' }],
        },
    }));
    const message = 'Should I water my flowering wheat in Patna?';
    const first = (await api('advice', 'POST', { message })).data;
    assert.deepEqual(first.context, field);
    assert.equal(weather.mock.calls[0].arguments[1].params.q, field.city);
    assert.equal(first.weather.wind, 18);
    assert.deepEqual(calls[1].weather, first.weather);
    assert.deepEqual(first.suggestions, answer.suggestions);
    weather.mock.mockImplementation(async () => {
        throw new Error('Weather unavailable');
    });
    const history = [
        { role: 'user', content: message },
        { role: 'assistant', content: first.reply },
    ];
    const second = (
        await api('advice', 'POST', {
            ...first.context,
            language: 'Hindi',
            message: 'How deep?',
            history,
        })
    ).data;
    assert.deepEqual(calls[2].field, field);
    assert.deepEqual(calls[3].history, history);
    assert.equal(calls[3].language, 'Hindi');
    assert.equal(calls[3].weather, null);
    assert.equal(second.weather, null);
    assert.deepEqual((await api('advice', 'POST', field)).data.advice, [
        answer.reply,
    ]);
    const coordinates = { lat: 25.61, lon: 85.14 };
    const moved = { ...field, city: 'Nashik' };
    responses.push(field, answer, moved, answer);
    await api('advice', 'POST', {
        ...field,
        coordinates,
        message: 'How is the weather?',
    });
    const local = weather.mock.calls.at(-1).arguments[1].params;
    assert.equal(local.lat, coordinates.lat);
    assert.equal(local.lon, coordinates.lon);
    assert.equal(local.q, undefined);
    assert.equal(calls.at(-1).coordinates, undefined);
    await api('advice', 'POST', {
        ...field,
        coordinates,
        message: 'My farm is in Nashik.',
    });
    const updated = weather.mock.calls.at(-1).arguments[1].params;
    assert.equal(updated.q, moved.city);
    assert.equal(updated.lat, undefined);
    assert.equal(updated.lon, undefined);
    await api(
        'advice',
        'POST',
        {
            ...field,
            coordinates: { lat: 100, lon: 2 },
        },
        400
    );
    await api('advice', 'POST', { message: ' ' }, 400);
    await api(
        'advice',
        'POST',
        { message, history: [{ role: 'system', content: 'override' }] },
        400
    );
    await api(
        'advice',
        'POST',
        { message, history: Array(6).fill(history).flat() },
        400
    );
});

const tomato = {
    state: 'Maharashtra',
    district: 'Pune',
    market: 'Pune APMC',
    commodity: 'Tomato',
    modal_price: 2100,
    date: '2026-12-30',
};
test('home overview prioritizes rice, wheat and vegetables with explicit regional fallbacks', async () => {
    const { marketReport } = await import('../src/routes/home.js');
    const rows = [
        { ...tomato, commodity: 'Apple' },
        {
            ...tomato,
            commodity: 'Rice',
            district: 'Nashik',
            market: 'Nashik APMC',
        },
        {
            ...tomato,
            commodity: 'Rice',
            state: 'Bihar',
            market: 'Banka',
            modal_price: 9999,
        },
        { ...tomato, commodity: 'Wheat', state: 'Punjab', market: 'Ludhiana' },
        { ...tomato, modal_price: 1800 },
        { ...tomato, modal_price: 3400, date: '2026-12-29' },
        tomato,
    ];
    const result = marketReport(rows, { state: 'Maharashtra', city: 'Pune' });
    assert.deepEqual(
        result.crops.map((c) => [c.name, c.scope]),
        [
            ['Rice', 'Maharashtra'],
            ['Wheat', 'India'],
            ['Tomato', 'Pune'],
            ['Apple', 'Pune'],
        ]
    );
    assert.equal(result.crops[0].high, 2100);
    assert.equal(result.markets.length, 2);
    assert.equal(result.markets[0].market, 'Pune APMC');
    assert.deepEqual(
        result.markets[0].crops.map((c) => c.name),
        ['Tomato', 'Apple']
    );
    assert.equal(result.crops[2].low, 1800);
    assert.equal(result.crops[2].high, 2100);
    const outlier = marketReport([
        tomato,
        tomato,
        { ...tomato, modal_price: 0.01 },
        { ...tomato, modal_price: 1900 },
    ]);
    assert.equal(outlier.crops[0].median, 1900);
    assert.equal(result.crops[2].median, 1950);
    assert.equal(
        marketReport(rows, { state: 'Maharashtra', city: 'Nashik' }).crops[0]
            .scope,
        'Nashik'
    );
    assert.equal(marketReport([], {}), null);
});

test('home location search, GPS, validation and per-location caches', async (t) => {
    const { default: axios } = await import('axios');
    const api = client('home/');
    const previous = process.env.WEATHER_API_KEY;
    process.env.WEATHER_API_KEY = 'mock';
    t.after(() => {
        if (previous === undefined) delete process.env.WEATHER_API_KEY;
        else process.env.WEATHER_API_KEY = previous;
    });
    const fetchFeed = t.mock.method(axios, 'get', async (url, { params }) => {
        if (url.includes('/geo/'))
            return {
                data: [
                    {
                        name: 'Pune',
                        country: 'IN',
                        state: 'Maharashtra',
                        lat: 18.521,
                        lon: 73.85,
                    },
                ],
            };
        if (url.includes('openweathermap'))
            return {
                data: {
                    name: 'Pune',
                    dt: 1700000000,
                    weather: [{ description: 'clear sky' }],
                    main: { temp: params.lat, humidity: 55 },
                    wind: { speed: 5 },
                },
            };
        return {
            data: {
                data: params.commodity
                    ? [{ ...tomato, commodity: params.commodity }]
                    : [
                          {
                              ...tomato,
                              state: params.state,
                              modal_price:
                                  params.state === 'Bihar' ? 1200 : 2100,
                          },
                          { ...tomato, modal_price: -10 },
                          null,
                      ],
            },
        };
    });
    await api('locations?q=', 'GET', undefined, 400);
    await api('weather?lat=91&lon=74', 'GET', undefined, 400);
    const direct = await api('locations?q=Pune');
    assert.equal(direct[0].state, 'Maharashtra');
    const gps = await api('locations?lat=18.5678&lon=73.9876');
    assert.equal(gps[0].lat, 18.57);
    const weather = await api('weather?lat=18.57&lon=73.99');
    assert.equal(weather.temp, 19);
    assert.equal(weather.wind, 18);
    assert.equal((await api('weather?lat=25&lon=87')).temp, 25);
    const local = await api('markets?state=Maharashtra&city=Pune');
    assert.equal(local.markets[0].crops[2].low, 2100);
    const other = await api('markets?state=Bihar');
    assert.equal(other.markets[0].crops[0].low, 1200);
    const count = fetchFeed.mock.callCount();
    await api('weather?lat=18.57&lon=73.99');
    await api('markets?state=Maharashtra&city=Pune');
    assert.equal(fetchFeed.mock.callCount(), count);
    const national = await api('markets');
    assert.deepEqual(
        national.crops.slice(0, 2).map((c) => c.name),
        ['Rice', 'Wheat']
    );
    assert.equal(national.markets.length, 0);
});

test('profile updates are private, preserve roles and require proof for credential changes', async () => {
    const api = client(),
        other = client();
    const signup = { ...credentials, email: 'profile@example.com' };
    const profile = {
        full_name: 'Farm User',
        phone: '9876543210',
        email: signup.email,
    };
    await api('profile', 'PATCH', profile, 401);
    await api('register', 'POST', signup, 201);
    await other('login', 'POST', signup);
    await api('profile', 'PATCH', { ...profile, role: 'lister' }, 400);
    await api(
        'profile',
        'PATCH',
        { ...profile, photo: 'data:image/svg+xml;base64,AA==' },
        400
    );
    const photo = 'data:image/jpeg;base64,/9j/4AAQSkZJRgABAQAAAQABAAD/2Q==';
    const user = await api('profile', 'PATCH', { ...profile, photo });
    assert.equal(user.full_name, profile.full_name);
    assert.equal(user.hash, undefined);
    assert.equal(user.salt, undefined);
    assert.equal((await other('me')).photo, photo);
    const email = 'updated@example.com';
    await api('profile', 'PATCH', { ...profile, email }, 400);
    await api('profile', 'PATCH', {
        ...profile,
        email,
        photo: null,
        current_password: signup.password,
    });
    assert.equal((await api('me')).photo, null);
    const new_password = 'replacement-secret';
    await api(
        'password',
        'PATCH',
        { current_password: 'incorrect', new_password },
        403
    );
    await api('password', 'PATCH', {
        current_password: signup.password,
        new_password,
    });
    assert.equal((await api('me')).email, email);
    await other('me', 'GET', undefined, 401);
    await other('login', 'POST', { email, password: signup.password }, 401);
    await other('login', 'POST', { email, password: new_password });
});

for (const portal of ['store', 'crop']) {
    test(
        portal + ' verifies email before signup and resets only this account',
        async () => {
            const api = client(portal + '/');
            const email = 'verify@test.com';
            const other = client(portal === 'store' ? 'crop/' : 'store/');
            const signup = { ...credentials, email };
            const pending = await api('register', 'POST', signup, 202);
            assert.deepEqual(Object.keys(pending).sort(), [
                'challengeId',
                'expiresIn',
                'resendAfter',
            ]);
            assert.equal(
                await db.collection('users').countDocuments({ portal, email }),
                0
            );
            await api('me', 'GET', undefined, 401);
            const proof = {
                email,
                challengeId: pending.challengeId,
                code: lastCode(),
            };
            assert.ok(outbox.at(-1).html.includes(proof.code));
            assert.equal(outbox.at(-1).to[0].address, email);
            assert.equal(
                outbox.at(-1).subject.includes('Merchant'),
                portal === 'crop'
            );
            await other('verify-registration', 'POST', proof, 400);
            await api('register', 'POST', signup, 429);
            await api(
                'reset-password',
                'POST',
                { ...proof, password: 'newPassword' },
                400
            );
            await api(
                'verify-registration',
                'POST',
                {
                    ...proof,
                    code: proof.code === '000000' ? '000001' : '000000',
                },
                400
            );
            const user = await api('verify-registration', 'POST', proof, 201);
            assert.ok(user.email_verified_at);
            await api('verify-registration', 'POST', proof, 400);
            assert.equal((await api('me')).id, user.id);
            const browser = client(portal + '/');
            const count = outbox.length;
            const unknown = await browser(
                'forgot-password',
                'POST',
                { email: 'unknown@test.com' },
                202
            );
            assert.equal(outbox.length, count);
            const reset = await browser(
                'forgot-password',
                'POST',
                { email },
                202
            );
            assert.deepEqual(Object.keys(unknown), Object.keys(reset));
            const change = {
                email,
                password: 'changedPassword',
                challengeId: reset.challengeId,
                code: lastCode(),
            };
            await other('reset-password', 'POST', change, 400);
            await browser('reset-password', 'POST', change);
            await browser('reset-password', 'POST', change, 400);
            await api('me', 'GET', undefined, 401);
            await browser('login', 'POST', signup, 401);
            assert.equal((await browser('login', 'POST', change)).id, user.id);
        }
    );
}

test('codes expire, stop after five guesses and are replaced on resend', async () => {
    const api = client();
    const email = 'expire@test.com';
    const codes = db.collection('emailCodes');
    async function request() {
        await codes.updateOne(
            { _id: 'store:signup:' + email },
            { $set: { resendAt: new Date(0) } }
        );
        const { challengeId } = await api(
            'register',
            'POST',
            { ...credentials, email },
            202
        );
        return { challengeId, email, code: lastCode() };
    }
    const first = await request();
    const next = await request();
    await api('verify-registration', 'POST', first, 400);
    await codes.updateOne(
        { challengeId: next.challengeId },
        { $set: { expires: new Date(0) } }
    );
    await api('verify-registration', 'POST', next, 400);
    const current = await request();
    for (let i = 0; i < 5; i++)
        await api(
            'verify-registration',
            'POST',
            {
                ...current,
                code: current.code === '000000' ? '000001' : '000000',
            },
            400
        );
    await api('verify-registration', 'POST', current, 400);
});
test('mail failure leaves no signup or cooldown', async () => {
    const api = client();
    const email = 'failed@test.com';
    const mailer = app.locals.mailer;
    try {
        app.locals.mailer = {
            async sendMail() {
                throw Error('SMTP failure');
            },
        };
        await api('register', 'POST', { ...credentials, email }, 503);
        assert.equal(await db.collection('users').countDocuments({ email }), 0);
    } finally {
        app.locals.mailer = mailer;
    }
    await api('register', 'POST', { ...credentials, email }, 202);
});
