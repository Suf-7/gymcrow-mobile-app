# GymFlow

GymFlow is the member app for a gym. After sign-in, a member can see their plan, show a short-lived entry pass, watch published workouts, buy supplements, and manage billing and health logs.

Screenshots are from the iPhone 16 Pro simulator, signed in as the demo member.

<p align="center">
  <img src="docs/screenshots/home.png" width="180" alt="Home, with the membership card, entry QR, weight, and today's calories" />
  <img src="docs/screenshots/entry.png" width="180" alt="Entry, with the reception QR and check-in history" />
  <img src="docs/screenshots/train.png" width="180" alt="Train, with category filters and published workout videos" />
  <img src="docs/screenshots/shop.png" width="180" alt="Shop, with the supplement catalog and cart" />
  <img src="docs/screenshots/account.png" width="180" alt="Account, with profile, billing, health logs, and orders" />
</p>

<p align="center">Home · Entry · Train · Shop · Account</p>

## What members can do

- **Home** shows the plan, status, expiry, amount due, and a button to check in.
- **Entry** scans the QR poster at the front desk to record a visit, with check-in history. Without a signal the scan is saved and sent once the phone is online. Members can still show their own code if the camera will not work.
- **Train** lists published workout videos, with category filters and playback.
- **Shop** covers the supplement catalog, search, cart, checkout, and orders.
- **Account** covers contact details, invoices and payments, private weight and calorie logs, and account deletion.

- **On your own:** sign up without a gym code to use only workouts and health logs.

Staff tools stay on the [Forma Gym](https://formagyms.vercel.app) website, which is also the backend for this app. Card numbers are never entered in GymFlow.

## Get it

<img src="docs/posters/install-poster.png" width="260" align="right" alt="Poster with a QR code that opens the GymFlow install page" />

Scan the poster, or open [gymflow-member.vercel.app/install](https://gymflow-member.vercel.app/install) on your phone. It shows the steps for your phone. Print the [A4 PDF](docs/posters/install-poster.pdf) for a front desk. Gyms can print their own version, with their name and gym code, from Check-in on the staff website.

- **Android:** install the APK from the [latest release](https://github.com/Suf-7/gymflow-mobile-app/releases/latest).
- **iPhone or computer:** open [gymflow-member.vercel.app](https://gymflow-member.vercel.app). On an iPhone, use Share, then Add to Home Screen.

Sign in with the app code from your gym's front desk, or create an account.

## Run it

```bash
npm install
cp .env.example .env
npx expo start
```

Press `i` to open the iOS simulator. `npm run ios` builds and launches the native iOS app.

The app reads two environment variables:

| Variable | Purpose |
| --- | --- |
| `EXPO_PUBLIC_USE_MOCK` | `true` uses the in-memory member seed. Leave it empty to call the gym API. |
| `EXPO_PUBLIC_API_URL` | Base URL of the gym API when mock mode is off, such as `https://formagyms.vercel.app/api/member/v1`. |

With mock mode on, sign in as:

- Active member: `member@gymflow.test` / `member123`
- Disabled account: `disabled@gymflow.test` / `member123`

The password-reset demo token is `demo-reset`.

Request and response shapes are documented in [docs/member-api.md](docs/member-api.md).

## Checks

```bash
npm run lint
npm run typecheck
npm test
```

## Release

Push a tag such as `v1.0.1`. GitHub Actions builds a signed APK and an app bundle for Google Play, and attaches both to a release. The signing key is in the repository secrets. Keep the backup safe: updates must be signed with the same key.

The browser version deploys to Vercel with `vercel deploy --prod`, using `vercel.json`. The build also writes a service worker, so the installed web app opens without a connection.

Links from the check-in poster open the Android app directly. `public/.well-known/assetlinks.json` proves the site and the app belong together, so it must list the fingerprint of the signing key. An app from Google Play needs Play's own signing fingerprint added too.
