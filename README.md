# Krishi Sathi

React and Vite use an Express 5 API backed by the MongoDB Node.js driver. Use Node.js 22.17 or newer.

## Run locally

From the repository root, open two terminals. In the first, run

```sh
cd backend
npm ci
npm run dev
```

With `MONGODB_URI` empty or set to the default `mongodb://127.0.0.1:27017/krishi_sathi?replicaSet=rs0`, `npm run dev` starts a local single-node replica set if the port is free. If MongoDB is already running there, it reuses it. Nodemon watches the API source and restarts the server on changes. Stop it with Ctrl+C.

The first local run downloads MongoDB. Data persists in `backend/.mongo-data`. Use this unauthenticated, loopback-only database on a trusted development machine. The default database port is 27017. To change it, set `LOCAL_DB_PORT` and leave `MONGODB_URI` empty. If you previously ran the local database on port 27018, keep that port for the existing data directory.

`npm run local` explicitly starts the bundled database without nodemon and ignores `MONGODB_URI`. Run only one backend command at a time.

In the second terminal, run

```sh
cd frontend
npm ci
npm run dev
```

Set `EMAIL_USER` to your Gmail address and `EMAIL_PASS` to a Gmail app password in `backend/.env`. Restart the backend after changing either value. Both portals use Nodemailer for sign-up verification and password recovery. Existing accounts can still sign in without a code.

Open [the store login](http://localhost:5173/store-login) or [the crop portal](http://localhost:5173/crop-portal). Check [API health](http://localhost:5001/api/v1/health) for a database ping. Use the same hostname for the API and frontend so the browser sends the session cookie.

- Sign up as a store business to add products, or a rentals business to list equipment. Use a farmer account to shop or rent.
- Merchants use Buy crops to post purchase requirements with a separate merchant account. Farmers use Sell crops in their Krishi Sathi dashboard. Legacy crop farmer records remain under their original IDs and are never merged by email.
- New requirements include a store address and pin visible to farmers. Older open requirements need a store location before pickup requests can be submitted. Each request shares a farm address and pin with the merchant. Distances are straight-line estimates in kilometres.
- A pending request does not reserve stock. Only the merchant who posted the offer can approve or decline it. Approval records a sale and reduces the available quantity. Closing the offer or reducing its remaining quantity below a pending request expires that request. Approved pickup details remain in transaction history.
- A fresh database has no users, orders or products. Existing accounts and historical records require a separate data import. No remote database is modified.
- The bundled 2024–25 MSP values seed the MongoDB rates collection once. Each rate is in rupees per kg. Listings retain their rate at creation. Update the rates and season before relying on them for current prices.

## Use an existing MongoDB deployment

Set `MONGODB_URI` in `backend/.env` to a MongoDB Atlas or replica set URI including a database name. See [backend/.env.example](backend/.env.example). The database user needs read, write and index creation permissions. Checkout, inventory, booking and sale updates use transactions, so standalone MongoDB is unsupported.

Run `npm start` from `backend` to connect to an already running database. For automatic reloads, `npm run dev` also honors a custom URI. It never falls back to a local database for a custom URI. Set `FRONTEND_URL` to the comma-separated allowed origins without trailing slashes. Set `VITE_API_URL` in `frontend/.env` to the API origin before building. Use HTTPS, same-site frontend and API hosts, and `NODE_ENV=production` for secure cookies. Passwords use salted scrypt. Sessions expire after seven days.

Optional integrations use server environment variables only. Gemini powers chat and advisory. OpenWeatherMap supplies weather data. Configure Gmail and Twilio for booking notifications. Notifications run after a successful booking and delivery failures do not cancel it. Contact submissions are saved in the contacts collection.

## API overview

In each portal, `POST /register` starts verification. Send the returned `challengeId`, email and six-digit `code` string to `POST /verify-registration` to create the account and sign in. For recovery, send the email to `POST /forgot-password`, then submit the same fields plus a new `password` to `POST /reset-password`. A reset ends existing sessions for that account. Both start endpoints return HTTP 202 with the challenge ID and timing information. Codes expire in ten minutes, allow five attempts and can be replaced after sixty seconds.

Routes below are relative to `/api/v1`. JSON requests use `Content-Type: application/json`. Send credentials with browser requests. The frontend client is [frontend/src/lib/api.js](frontend/src/lib/api.js).

| Prefix | Routes |
| --- | --- |
| /store and /crop | POST /register, /verify-registration, /forgot-password, /reset-password, /login, /logout and GET /me |
| /store | GET /stats, GET/POST /products, GET/PATCH/DELETE /products/:id |
| /store | GET/POST/DELETE /cart, PATCH/DELETE /cart/:id, GET/POST /wishlist, DELETE /wishlist/:productId |
| /store | POST /checkout, GET /orders, POST /orders/:id/reorder, GET /sales, PATCH /sales/:id |
| /store | GET/POST /equipment, DELETE /equipment/:id, GET/POST /bookings |
| /crop (merchants) | GET /rates, GET/POST /listings, POST /listings/:id/close, POST /listings/:id/location, GET /requests, POST /requests/:id/decision, GET /transactions |
| /store/crops (farmers) | GET /rates, GET /listings, GET/POST /requests, GET /transactions |
| Public | GET /home/locations, /home/weather, /home/markets, /health, POST /contact, /chat, /advice, /msp-rate |

Booking times must be ISO timestamps with a timezone. Checkout reads the signed-in buyer's cart, groups products by seller, and charges ₹99 shipping once on carts below ₹5,000. Orders record purchases without processing payments.

## Verification

From `backend`, run `npm run check:env` to check the configured MongoDB connection, Gemini model availability, OpenWeatherMap, Gmail SMTP login and Twilio SMS sender. It skips missing integrations, prints no credentials and sends no messages. It uses `MONGODB_URI`. When checking the local development database, run `npm run dev` first and set the local URI in `MONGODB_URI` with the same port as `LOCAL_DB_PORT`.

Run `npm test` in `backend` for integration tests using a temporary MongoDB replica set. These tests need local ports and a MongoDB binary download on first use. Run `npm run build` in `frontend` to build the web application.


## Homepage updates

Visitors can search a place by name or share browser location. Coordinates are rounded to two decimal places. The selected place is stored for the browser tab session and can be cleared. OpenWeather supplies geocoding and current conditions.

- `GET /api/v1/home/locations?q=Pune` searches by name. Use `?lat=18.52&lon=73.86` for reverse lookup or on the `/home/weather` endpoint.
- `GET /api/v1/home/markets?state=Maharashtra&city=Pune` prioritizes matching districts or market names. Without an Indian state the overview shows national prices. Rice and wheat use state or India figures if local quotes are missing. Each overview row identifies its area. A selected mandi shows its own quotes only.
- Prices are daily modal prices in rupees per quintal. The overview displays the median of the reported modal prices for each crop and area. Selecting a mandi shows the range across reported varieties and grades. Each feed query can return up to 1,000 rows. District and staple queries supplement statewide results. Coverage varies by reporting day.

Mandi prices come from Agmarknet, published on [data.gov.in](https://www.data.gov.in/resource/9ef84268-d588-465a-a308-a864a43d0070) under the Government Open Data License – India, via [India API](https://api.dharun.dev/docs/mandi). These are separate from the crop portal’s MSP references.

The backend caches weather for 10 minutes and market reports for 30 minutes. The community card is a simulation with a new sample every five seconds. It does not track signed-in users.
