# Krishi Sathi

React and Vite use an Express 5 API backed by the MongoDB Node.js driver. Use Node.js 22.17 or newer.

## Run locally

From the repository root, open two terminals. In the first, run

```sh
cd backend
npm ci
npm run local
```

This starts a single-node MongoDB replica set on the loopback port set by `LOCAL_DB_PORT` (27017 in the example, otherwise 27018) and the API on port 5001. The first run downloads MongoDB. Data persists in the ignored `backend/.mongo-data` directory. Use this mode only on a trusted development machine. It runs without database authentication and ignores `MONGODB_URI`. Stop with Ctrl+C.

In the second terminal, run

```sh
cd frontend
npm ci
npm run dev
```

Open [the store login](http://localhost:5173/store-login) or [the crop portal](http://localhost:5173/crop-portal). Check [API health](http://localhost:5001/api/v1/health) for a database ping. Use the same hostname for the API and frontend so the browser sends the session cookie.

- Sign up as a store business to add products, or a rentals business to list equipment. Use a farmer account to shop or rent.
- The crop portal has separate accounts. A buyer posts a crop requirement and a farmer records a sale against it.
- A fresh database has no users, orders or products. Existing accounts and historical records require a separate data import. No remote database is modified.
- The bundled 2024–25 MSP values seed the MongoDB rates collection once. Each rate is in rupees per kg. Listings retain their rate at creation. Update the rates and season before relying on them for current prices.

## Use an existing MongoDB deployment

Set `MONGODB_URI` in `backend/.env` to a MongoDB Atlas or replica set URI including a database name. See [backend/.env.example](backend/.env.example). The database user needs read, write and index creation permissions. Checkout, inventory, booking and sale updates use transactions, so standalone MongoDB is unsupported.

Run `npm start` or `npm run dev` from `backend`. Set `FRONTEND_URL` to the comma-separated allowed origins without trailing slashes. Set `VITE_API_URL` in `frontend/.env` to the API origin before building. Use HTTPS, same-site frontend and API hosts, and `NODE_ENV=production` for secure cookies. Passwords use salted scrypt. Sessions expire after seven days.

Optional integrations use server environment variables only. Gemini powers chat and advisory. OpenWeatherMap supplies weather data. Configure Gmail and Twilio for booking notifications. Notifications run after a successful booking and delivery failures do not cancel it. Contact submissions are saved in the contacts collection.

## API overview

Routes below are relative to `/api/v1`. JSON requests use `Content-Type: application/json`. Send credentials with browser requests. The frontend client is [frontend/src/lib/api.js](frontend/src/lib/api.js).

| Prefix | Routes |
| --- | --- |
| /store and /crop | POST /register, /login, /logout and GET /me |
| /store | GET /stats, GET/POST /products, GET/PATCH/DELETE /products/:id |
| /store | GET/POST/DELETE /cart, PATCH/DELETE /cart/:id, GET/POST /wishlist, DELETE /wishlist/:productId |
| /store | POST /checkout, GET /orders, POST /orders/:id/reorder, GET /sales, PATCH /sales/:id |
| /store | GET/POST /equipment, DELETE /equipment/:id, GET/POST /bookings |
| /crop | GET /rates, GET/POST /listings, GET/POST /transactions |
| Public | GET /health, POST /contact, /chat, /advice, /msp-rate |

Booking times must be ISO timestamps with a timezone. Checkout reads the signed-in buyer's cart, groups products by seller, and charges ₹99 shipping once on carts below ₹5,000. Orders record purchases without processing payments.

## Verification

From `backend`, run `npm run check:env` to check the configured MongoDB connection, Gemini model availability, OpenWeatherMap, Gmail SMTP login and Twilio SMS sender. It skips missing integrations, prints no credentials and sends no messages. It uses `MONGODB_URI`. When checking the local development database, run `npm run local` first and match the URI port to `LOCAL_DB_PORT`.

Run `npm test` in `backend` for integration tests using a temporary MongoDB replica set. These tests need local ports and a MongoDB binary download on first use. Run `npm run build` in `frontend` to build the web application.
