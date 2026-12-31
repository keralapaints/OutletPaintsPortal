# Outlet Points Portal

A MERN portal for recording the points each factory outlet earns from paint sales every day, with day-wise and month-wise reports against target points.

- **Enter points**: pick a day and an outlet, type the number of packs sold for each product. Points are calculated as you type.
- **Day report**: every outlet's points for the day against its daily target, product by product. It says clearly whether all outlets have submitted (final) or which ones are still pending.
- **Month report**: each outlet's total against its monthly target, a day-by-day table, a chart and product-wise sales.
- **Outlets**: the administrator creates, edits and deactivates outlets.
- **Products and points**: the administrator changes the points for any pack, adds pack sizes (for example 4 L or 10 L) and adds new products.
- **Targets**: default daily and monthly targets per outlet, with the option to set a different target for a particular month.
- **CSV download and print** for both reports.

## Requirements

- Node.js 18 or newer
- MongoDB (local, or a MongoDB Atlas connection string)

## Run it locally

```bash
# 1. Install everything (root, server and client)
npm run install:all

# 2. Create the server settings file and edit it
cp server/.env.example server/.env
#    Set MONGO_URI, JWT_SECRET, ADMIN_EMAIL and ADMIN_PASSWORD

# 3. Start the API (port 5000) and the React app (port 5173) together
npm run dev
```

Open http://localhost:5173 and sign in with the `ADMIN_EMAIL` and `ADMIN_PASSWORD` from `server/.env`.

On first start the server creates, if they do not exist yet:

- the administrator account from `.env`,
- the starting products and points (see below),
- the settings record (1 point = ₹150).

Change the administrator password from **Settings** after the first sign-in.

### Optional: sample data

```bash
npm run seed:demo
```

Adds three demo outlets and made-up points for the current month so the reports have something to show. Use it only on a test database.

## Starting products and points

| Product | Pack | Points |
| --- | --- | --- |
| Smart Shine | 1 L / 20 L | 1 / 20 |
| Silver Interior, Silver Exterior | 1 L / 20 L | 2 / 40 |
| Gold Interior, Gold Exterior | 1 L / 20 L | 2.5 / 50 |
| Bhadram Interior, Bhadram Exterior | 1 L / 20 L | 3 / 60 |
| Cool Coat | 1 L / 20 L | 2.5 / 50 |
| Aqua Seal | 3 Kg / 15 Kg | 4 / 20 |

These live in `server/src/modules/products/product.defaults.js` and are only loaded into an empty database. After that, manage them from **Products and points** in the portal.

## How the points rules work

- **One entry per outlet per day.** Saving again for the same outlet and day updates that entry.
- **Past points never change by accident.** Each entry stores the points per pack that applied when it was saved. If the administrator later changes a product's points, entries already submitted keep their old points. When such an entry is opened again, the form offers "Recalculate with today's points".
- **The rupee value of a point** (Settings) is stored with each entry in the same way.
- **Targets**: each outlet has default daily and monthly targets. The Targets page can override them for one month; other months keep using the defaults.
- **Deactivated outlets and products** disappear from the entry sheet but stay in past reports. Anything that already has points on record cannot be deleted, only deactivated.
- **No future dates.** "Today" is decided by `APP_TIMEZONE` (default `Asia/Kolkata`).

## Project structure

```
outlet-points-portal/
├── package.json              Root scripts: install:all, dev, build, start, seed, test
├── server/                   Express + MongoDB API
│   ├── .env.example
│   ├── src/
│   │   ├── server.js         Starts the app
│   │   ├── app.js            Express setup; serves client/dist in production
│   │   ├── routes.js         Mounts every module under /api
│   │   ├── bootstrap.js      First-run setup (admin, products, settings)
│   │   ├── config/           env.js, db.js
│   │   ├── middleware/       auth.js, validate.js, errorHandler.js
│   │   ├── utils/            ApiError, asyncHandler, dates, number, zodHelpers, text
│   │   ├── scripts/          seed.js, seedDemo.js
│   │   └── modules/          One folder per feature
│   │       ├── auth/         user.model, auth.service, auth.controller, auth.routes, auth.validation
│   │       ├── outlets/      outlet.model, .service, .controller, .routes, .validation
│   │       ├── products/     product.model, .service, .controller, .routes, .validation, product.defaults
│   │       ├── entries/      entry.model, entry.calculator (points maths), .service, .controller, .routes, .validation
│   │       ├── targets/      target.model, target.service, target.routes
│   │       ├── reports/      report.builder (report maths), report.service, report.routes
│   │       └── settings/     setting.model, setting.service, setting.routes
│   └── tests/                Unit tests for the points and report maths
└── client/                   React (Vite)
    └── src/
        ├── main.jsx, App.jsx
        ├── api/              http.js (axios + token), index.js (one object per module)
        ├── context/          AuthContext, SettingsContext, ToastContext
        ├── hooks/            useFetch
        ├── utils/            dates, format, csv
        ├── styles/           tokens.css (colours, fonts), base, layout, components, features, print
        ├── components/
        │   ├── layout/       AppShell, Sidebar, PageHeader, ProtectedRoute, navigation
        │   └── ui/           Button, Panel, Field, Modal, Badge, StrokeProgress, DayBars, steppers...
        └── features/         One folder per page
            ├── auth/         LoginPage
            ├── dashboard/    DashboardPage, OutletStanding, ProductMix
            ├── entries/      DailyEntryPage, EntryForm, ProductChip, OutletPicker, entryMath
            ├── reports/      DailyReportPage, MonthlyReportPage, exporters, components/
            ├── outlets/      OutletsPage, OutletFormModal
            ├── products/     ProductsPage, ProductFormModal
            ├── targets/      TargetsPage
            └── settings/     SettingsPage, GeneralSettingsForm, PasswordForm
```

Where to look for common changes:

| To change | Edit |
| --- | --- |
| How points are calculated | `server/src/modules/entries/entry.calculator.js` |
| What the reports contain | `server/src/modules/reports/report.builder.js` |
| Colours, fonts, corner radius | `client/src/styles/tokens.css` |
| Sidebar menu | `client/src/components/layout/navigation.js` |
| Logo mark | `client/src/components/layout/BrandMark.jsx` |

## API

All routes are under `/api`. Everything except sign-in needs `Authorization: Bearer <token>`.

| Method | Route | Purpose |
| --- | --- | --- |
| POST | `/auth/login` | Sign in, returns a token |
| GET | `/auth/me` | Current user |
| PUT | `/auth/password` | Change password |
| GET / POST | `/outlets` | List (`?includeInactive=true`) / create |
| PUT / DELETE | `/outlets/:id` | Update / delete |
| GET / POST | `/products` | List (`?includeInactive=true`) / create |
| PUT / DELETE | `/products/:id` | Update points and packs / delete |
| GET | `/entries/lookup?outletId=&date=` | The saved entry for an outlet and day |
| PUT | `/entries` | Create or update an entry |
| DELETE | `/entries/:id` | Delete an entry |
| GET | `/targets?month=YYYY-MM` | Targets that apply in a month |
| PUT | `/targets` | Save targets for a month |
| POST | `/targets/reset` | Put an outlet back on its default targets |
| GET | `/reports/daily?date=YYYY-MM-DD` | Day report |
| GET | `/reports/monthly?month=YYYY-MM` | Month report |
| GET / PUT | `/settings` | Company name and value of a point |

## Tests

```bash
npm test
```

Runs the unit tests for the points calculator and the report builders (Node's built-in test runner, no database needed).

## Deploying as one service (for example Render)

In production the Express server also serves the built React app, so one web service is enough.

- **Build command:** `npm run build`
- **Start command:** `npm start`
- **Environment variables:** `NODE_ENV=production`, `MONGO_URI`, `JWT_SECRET`, `ADMIN_EMAIL`, `ADMIN_PASSWORD`, `APP_TIMEZONE=Asia/Kolkata`, and `CLIENT_ORIGIN` set to the site's own address.

If the React app is hosted separately from the API, set `VITE_API_URL` in `client/.env` to the API address (ending in `/api`) before building, and set `CLIENT_ORIGIN` on the server to the React app's address.

## Security notes

- Passwords are hashed with bcrypt; sign-in is rate limited (20 attempts per 15 minutes).
- Use a long random `JWT_SECRET` and a strong `ADMIN_PASSWORD` before going live. Never commit `server/.env`.
- All input is validated on the server with zod before it reaches the database.
