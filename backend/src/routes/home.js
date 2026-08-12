import { Router } from 'express';
import axios from 'axios';
import { z } from 'zod';
import { currentWeather } from '../controllers/advisor.controller.js';
import { ApiError } from '../utils/ApiError.js';

const router = Router();
const minute = 60_000;
const place = z
    .string()
    .trim()
    .min(1)
    .max(100)
    .regex(/^[\p{L}\p{M}\d .(),'’&/-]+$/u);
const coordinate = (limit) =>
    z
        .string()
        .trim()
        .min(1)
        .pipe(z.coerce.number().min(-limit).max(limit))
        .transform((n) => Number(n.toFixed(2)));
const coords = z.object({ lat: coordinate(90), lon: coordinate(180) });
const locationQuery = z.union([coords, z.object({ q: place })]);
const marketQuery = z.object({
    state: place.optional(),
    city: place.optional(),
});

// Bound memory and coalesce simultaneous lookups without sharing results between locations.
function cached(load, lifetime, capacity) {
    const cache = new Map();
    return async (query) => {
        const key = JSON.stringify(query);
        const item = cache.get(key);
        if (item && item.expires > Date.now()) return item.promise;
        cache.delete(key);
        if (cache.size >= capacity) cache.delete(cache.keys().next().value);
        const entry = { expires: Date.now() + lifetime };
        entry.promise = load(query)
            .catch(() => null)
            .then((value) => {
                if (!value) entry.expires = Date.now() + minute;
                return value;
            });
        cache.set(key, entry);
        return entry.promise;
    };
}

const normalize = (text) =>
    text
        .normalize('NFD')
        .replace(/\p{M}/gu, '')
        .toLowerCase()
        .replace(/[^\p{L}\d]/gu, '');
const stateAliases = new Map([
    ['delhi', 'NCT of Delhi'],
    ['nationalcapitalterritoryofdelhi', 'NCT of Delhi'],
    ['kerala', 'Keralam'],
    ['orissa', 'Odisha'],
    ['uttaranchal', 'Uttarakhand'],
    ['jammukashmir', 'Jammu and Kashmir'],
    ['pondicherry', 'Puducherry'],
]);
const cityAliases = new Map([
    ['newdelhi', 'Delhi'],
    ['bangalore', 'Bengaluru'],
    ['bombay', 'Mumbai'],
    ['madras', 'Chennai'],
    ['calcutta', 'Kolkata'],
    ['gurgaon', 'Gurugram'],
]);
const lookup = cached(
    async (query) => {
        const search = 'q' in query;
        const endpoint = search ? 'direct' : 'reverse';
        const { data } = await axios.get(
            'https://api.openweathermap.org/geo/1.0/' + endpoint,
            {
                params: {
                    ...(search ? { q: query.q } : query),
                    limit: 5,
                    appid: process.env.WEATHER_API_KEY,
                },
                timeout: 6000,
            }
        );
        if (!Array.isArray(data)) return null;
        const places = new Map();
        for (const row of data) {
            if (
                !row.name ||
                !row.country ||
                !Number.isFinite(row.lat) ||
                !Number.isFinite(row.lon)
            )
                continue;
            const city = row.name;
            const state = row.state || '';
            const key =
                normalize(city) + '/' + normalize(state) + '/' + row.country;
            if (!places.has(key))
                places.set(key, {
                    city,
                    state,
                    country: row.country,
                    lat: search ? Number(row.lat.toFixed(2)) : query.lat,
                    lon: search ? Number(row.lon.toFixed(2)) : query.lon,
                });
            if (!search) break;
        }
        return [...places.values()].sort(
            (a, b) => Number(b.country === 'IN') - Number(a.country === 'IN')
        );
    },
    60 * minute,
    256
);
const weather = cached((query) => currentWeather(query), 10 * minute, 512);
router.get('/locations', async (req, res) => {
    const query = locationQuery.parse(req.query);
    if (!process.env.WEATHER_API_KEY)
        throw new ApiError(503, 'Location lookup is unavailable');
    const results = await lookup(query);
    if (!results) throw new ApiError(503, 'Location lookup is unavailable');
    res.json(results);
});
router.get('/weather', async (req, res) => {
    const value = await weather(coords.parse(req.query));
    if (!value) throw new ApiError(503, 'Weather unavailable');
    res.json(value);
});

const report = z.object({
    date: z.iso.date(),
    state: place,
    district: z.string().trim().min(1),
    market: z.string().trim().min(1),
    commodity: z.string().trim().min(1),
    variety: z.string().nullish(),
    grade: z.string().nullish(),
    modal_price: z.number().positive(),
});
const loadRows = cached(
    async (params) => {
        const { data } = await axios.get('https://api.dharun.dev/v1/mandi', {
            params: { ...params, limit: 1000 },
            timeout: 8000,
        });
        if (!Array.isArray(data?.data)) return null;
        return data.data
            .map((row) => report.safeParse(row))
            .filter((r) => r.success)
            .map((r) => r.data);
    },
    30 * minute,
    96
);

const vegetables = [
    'tomato',
    'onion',
    'potato',
    'brinjal',
    'cabbage',
    'cauliflower',
    'carrot',
    'bhindi',
    'peas',
    'beans',
    'cucumber',
    'gourd',
    'spinach',
    'chilli',
    'radish',
    'capsicum',
    'garlic',
    'okra',
];
function priority(name) {
    const crop = name.toLowerCase();
    if (crop === 'rice') return 0;
    if (crop === 'wheat') return 1;
    return vegetables.some((v) => crop.includes(v)) ? 2 : 3;
}
function byCrop(a, b) {
    return priority(a.name) - priority(b.name) || a.name.localeCompare(b.name);
}
function prices(rows) {
    const crops = new Map();
    for (const { commodity, modal_price } of rows) {
        if (!crops.has(commodity)) crops.set(commodity, []);
        crops.get(commodity).push(modal_price);
    }
    return Array.from(crops, ([name, quotes]) => {
        quotes.sort((a, b) => a - b);
        const middle = Math.floor(quotes.length / 2);
        const median =
            quotes.length % 2
                ? quotes[middle]
                : (quotes[middle - 1] + quotes[middle]) / 2;
        return { name, low: quotes[0], high: quotes.at(-1), median };
    }).sort(byCrop);
}

// State, district and staple queries overlap. Count each reported
// variety/grade only once when calculating an overview median.
export function marketReport(rows, { state, city } = {}) {
    const date = rows.reduce(
        (latest, r) => (r.date > latest ? r.date : latest),
        ''
    );
    if (!date) return null;
    const unique = new Map();
    for (const row of rows) {
        if (row.date !== date) continue;
        const key = JSON.stringify([
            row.state,
            row.district,
            row.market,
            row.commodity,
            row.variety,
            row.grade,
            row.modal_price,
        ]);
        unique.set(key, row);
    }
    const latest = Array.from(unique.values());
    const inState = state
        ? latest.filter((r) => normalize(r.state) === normalize(state))
        : [];
    const cityName = city && normalize(city);
    const local = cityName
        ? inState.filter(
              (r) =>
                  normalize(r.district) === cityName ||
                  normalize(r.market.replace(/\s+APMC$/i, '')) === cityName
          )
        : [];
    const markets = new Map();
    for (const row of inState) {
        const id = row.district + '/' + row.market;
        if (!markets.has(id))
            markets.set(id, {
                id,
                market: row.market,
                district: row.district,
                rows: [],
            });
        markets.get(id).rows.push(row);
    }
    const list = Array.from(markets.values(), ({ rows, ...market }) => ({
        ...market,
        local: local.includes(rows[0]),
        crops: prices(rows),
    })).sort(
        (a, b) =>
            Number(b.local) - Number(a.local) ||
            a.market.localeCompare(b.market)
    );

    // Prefer a matched area, then state, then India for each staple.
    // Other crops come only from the narrowest available reporting area.
    const overview = new Map();
    for (const [group, scope] of [
        [local, city],
        [inState, state],
        [latest, 'India'],
    ]) {
        if (!group.length) continue;
        const first = !overview.size;
        for (const crop of prices(group)) {
            if (!overview.has(crop.name) && (first || priority(crop.name) < 2))
                overview.set(crop.name, { ...crop, scope });
        }
    }
    return { date, markets: list, crops: [...overview.values()].sort(byCrop) };
}

router.get('/markets', async (req, res) => {
    let { state, city } = marketQuery.parse(req.query);
    if (state) state = stateAliases.get(normalize(state)) || state;
    if (city) city = cityAliases.get(normalize(city)) || city;
    const requests = [{ commodity: 'Rice' }, { commodity: 'Wheat' }];
    if (state) {
        requests.push({ state });
        if (city) requests.push({ state, district: city });
    } else {
        requests.push(
            { commodity: 'Tomato' },
            { commodity: 'Onion' },
            { commodity: 'Potato' }
        );
    }
    const results = await Promise.all(requests.map(loadRows));
    const rows = results.flatMap((batch, index) => {
        const filter = requests[index];
        return (batch || []).filter(
            (r) => !filter.commodity || r.commodity === filter.commodity
        );
    });
    const data = marketReport(rows, { state, city });
    if (!data) throw new ApiError(503, 'Mandi reports unavailable');
    res.json(data);
});
export default router;
