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

- **Home** shows the plan, status, expiry, amount due, a gate pass, and today's weight and calorie logs.
- **Entry** shows a QR code that refreshes on a timer, a reason when entry is blocked, and check-in history.
- **Train** lists published workout videos, with category filters and playback.
- **Shop** covers the supplement catalog, search, cart, checkout, and orders.
- **Account** covers contact details, invoices, card payments, autopay, and private weight and calorie logs.

Staff tools stay on the web app. Card numbers are never entered in GymFlow.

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
| `EXPO_PUBLIC_API_URL` | Base URL of the gym API when mock mode is off. |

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
