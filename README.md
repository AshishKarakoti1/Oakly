# Oakly

[**Live Demo ↗**](https://oakly-blue.vercel.app)

Oakly is a furniture and home decor storefront for India, built with React, Express and MongoDB. Customers can compare finishes, save products and place orders in INR. Administrators manage the catalogue, stock and fulfilment in a separate dashboard.

**Portfolio demo.** Checkout supports cash on delivery and simulated online payments. No real payments are processed.

[Local setup](#local-setup) · [Checkout design](#checkout-design) · [Tests](#tests) · [Hosting](#hosting)

![Oakly living room collection with a cream sectional and a round coffee table](client/public/images/unsplash/hero.webp)

## What you can do

- **Shop** by category, search the catalogue, filter by price or availability and compare variant prices and dimensions.
- **Save selections** in a guest cart or wishlist and carry them into a customer account after sign-in.
- **Check out** with a delivery address, review the server-calculated total and track orders from your account.
- **Manage the store** through role-protected admin routes. Edit products, replace a product photo through Cloudinary, adjust variant stock and update order status.

## Checkout design

A customer can open checkout in two tabs, submit an order twice or lose the response after the order succeeds. Oakly handles these cases on the server.

1. **Review.** The API checks the cart revision and calculates a preview from current prices and quantities.
2. **Place the order.** The API rechecks the cart and preview. A MongoDB transaction deducts available stock, creates the order and clears the cart together. If a variant has insufficient stock, the transaction rolls back.
3. **Retry safely.** The client reuses an idempotency key for the same attempt. The server can return the existing order without deducting stock again. Reusing the key for a changed request triggers a conflict.

Follow the implementation from the [checkout page](client/src/pages/Checkout.jsx) through the [order request](client/src/services/api/orders.js) to the [order service](server/src/services/order.service.js).

## Architecture

| Layer | Implementation |
| --- | --- |
| [Storefront and admin](client/src) | React, JavaScript, Vite, Tailwind CSS, React Router, Context, reducers and Axios |
| [REST API](server/src/routes) | Node.js, Express, Zod, Helmet and CORS |
| [Accounts](server/src/services/auth.service.js) | bcrypt password hashes, a signed JWT in an HttpOnly cookie and revocable sessions in MongoDB |
| [Data](server/src/models) | Mongoose models for products, variants, shopping state, users, sessions and orders |
| [Product photos](server/src/services/image.service.js) | Multer and Cloudinary, with one photo shared by all variants |

## Local setup

Use **Node.js 24**, npm and a dedicated MongoDB Atlas development cluster or local replica set. Checkout requires transactions. Cloudinary credentials are needed to upload product photos.

### 1. Install dependencies

Run these commands in PowerShell. The client and server have separate lockfiles.

```powershell
git clone https://github.com/AshishKarakoti1/Oakly.git
cd Oakly
npm ci --prefix client
npm ci --prefix server
Copy-Item client/.env.example client/.env
Copy-Item server/.env.example server/.env
```

### 2. Configure the environment

Keep both local environment files out of Git. Use the same hostname throughout local development.

| File | Variable | Local value |
| --- | --- | --- |
| client/.env | VITE_API_URL | http://localhost:5000/api/v1 |
| server/.env | NODE_ENV | development |
| server/.env | PORT | 5000 |
| server/.env | CLIENT_ORIGIN | http://localhost:5173 |
| server/.env | MONGODB_URI | Connection string for your development cluster |
| server/.env | JWT_SECRET | A fresh 64-character hexadecimal secret |
| server/.env | CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, CLOUDINARY_API_SECRET | Server-side Cloudinary credentials for uploads |
| server/.env | TRUST_PROXY_HOPS | 0 for direct local connections |

Generate a local JWT secret and put the output in server/.env.

```powershell
node -e "console.log(require('node:crypto').randomBytes(32).toString('hex'))"
```

### 3. Load sample data and start the API

**Check the database target first.** The [database connection](server/src/config/db.js) selects the database named `oakly` even if the URI contains a different database name. Use a separate development cluster or replica set.

From the repository root, run the following in the first terminal.

```powershell
cd server
npm run seed:check
npm run seed
npm run seed:verify
npm run dev
```

The [sample catalogue](server/seeds/catalogue.js) contains 7 categories, 25 subcategories, 36 products and 105 variants. The seed supplies catalogue data. Product photos uploaded to a different Cloudinary account are not included.

### 4. Start the storefront

Open a second terminal at the repository root.

```powershell
cd client
npm run dev
```

Open [Oakly](http://localhost:5173) and check [API readiness](http://localhost:5000/api/v1/ready). If Vite chooses another port, update CLIENT_ORIGIN and restart the API.

### 5. Try the customer and admin flows

Register a customer, add a product to the cart and place a simulated order. Check the order history and confirm the cart is empty.

For admin testing, register a **separate development account**. In your development database, verify its email and ID in the users collection, change only that account's role from `customer` to `admin`, then sign out and sign back in. Open the [admin dashboard](http://localhost:5173/admin). The [admin API](server/src/routes/admin.routes.js) checks the session and role on the server.

## Tests

From the repository root, run the client tests, lint, production build and server tests.

```powershell
cd client
node --test "tests/*.test.js" "tests/*.test.mjs"
npm run lint
npm run build
cd ../server
npm test
```

The [client tests](client/tests) cover shopping state, account flows, checkout and admin forms. The [server tests](server/tests) cover authentication, validation, inventory, order handling and product photos. Upload tests use mocked Cloudinary calls.

## Hosting

The [Vercel configuration](client/vercel.json) expects `client/` as the project root. The production client calls `/api/v1` on the storefront origin. Vercel forwards API requests to `https://oakly-api.onrender.com` before applying the React Router fallback. No frontend environment variables are required for production.

On Render, use `server/` as the root, `npm ci` to install and `npm start` to run the API. Set NODE_ENV to production, CLIENT_ORIGIN to the exact HTTPS storefront origin and supply the server secrets, including all three Cloudinary settings. Verify proxy handling, cookie persistence and photo uploads on the actual hosts before sharing a demo.

---

Built by [Ashish Karakoti](https://github.com/AshishKarakoti1) · [Storefront cover photo on Unsplash](https://images.unsplash.com/photo-1616486338812-3dadae4b4ace)
