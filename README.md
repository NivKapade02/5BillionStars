# 5 Billion Stars campsite website

Angular website with WhatsApp booking requests and a private admin booking table.
The deployed Spark flow uses Firestore for booking storage, Firebase Authentication
for the designated admin, and realtime Firestore updates for Booking Requests.
Visitors and charts use recorded browser events. Booking leads, follow-up, manual payment records, and admin audit history update live. The guest must still tap Send in WhatsApp; bank payments and message delivery are not verified automatically.

See [Firebase Spark setup and deployment](docs/firebase-deployment.md) for console
setup, Security Rules, deployment commands and verification.

```powershell
npm install
npm start
npm run build
```

Firebase web config is in `src/app/firebase-client.ts`. Admin passwords belong in
Firebase Authentication, never in frontend files. Deploy `firestore.rules` before
using the form. The browser does not use `/api` or the local `.env`.

The optional legacy SQLite API remains under `server/` and can be run separately
with Node 24+, a server-only `.env`, and `npm run start:server`. Its local records
are separate from Firestore. Its tests run with `npm run test:server`.


## Angular application structure

The application uses standalone components and lazy feature route arrays.

- `src/app/core`: root-provided singleton services, authentication, guards, Firebase initialization, service contracts, content defaults, and SEO. Gallery seed data lives here because content defaults also consume it.
- `src/app/shared`: reusable standalone components, directives, pricing constants, models, and utility functions.
- `src/app/features`: home, events, booking, policies, and admin. Each feature owns its route array; pages and supporting components keep templates, styles, and tests together.

Core and shared must not import features. Shared presentation components may consume core services. Admin content previews may import public feature components; the homepage may embed the booking page in its dialog. Keep singleton providers at root and import standalone components explicitly. Root configuration and cross-feature integration tests remain in `src/app`.
