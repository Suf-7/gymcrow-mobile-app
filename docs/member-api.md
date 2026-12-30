# GymFlow member API

The mobile app is a client. It becomes a working gym app when `EXPO_PUBLIC_USE_MOCK` is unset and `EXPO_PUBLIC_API_URL` points at a service that implements this contract. That service is the Forma Gym backend, at `https://formagyms.vercel.app/api/member/v1`.

The app never talks to the database. It never collects a card number or CVV. Staff tools (plans, invoices, product catalog, publishing videos, scanning the entry QR) stay on the web app, but those actions have to exist on the same backend or the member screens have nothing real to show.

Paths below are relative to `EXPO_PUBLIC_API_URL` with no trailing slash. Example: `https://api.example.com/auth/login`.

## How entry and fees work

The phone displays data. The server decides whether the member may enter and whether a fee is cleared. Both checks happen again at the front desk, because a QR code that was valid when it was drawn can expire, or a payment can fail, before it is scanned.

**Fee status.** Each invoice is `unpaid`, `pending`, `paid`, or `failed`. A matching payment is `pending`, `successful`, or `failed`.

- **Cleared.** The invoice is `paid` and the payment is `successful`. The provider has confirmed the money. `amountDue` does not include it.
- **Pending.** A charge was sent and the provider has not confirmed it yet. The invoice or the payment is `pending`. It is not cleared, and it must not be charged a second time. `amountDue` still ignores it so the member is not asked to pay the same bill twice while it is in flight.
- **Still due.** The invoice is `unpaid`, or the last attempt `failed`. It stays in `amountDue`. The member can pay or retry from Billing. Turning autopay off does not clear these invoices.

Home reads `GET /me/membership` for the total still due and the next due date. Billing reads the invoice and payment lists for the status of each bill. A fee becomes cleared only when the payment provider’s webhook confirms it. The app never marks an invoice paid by itself.

**Desk QR.** Members check in by scanning a poster at the front desk. The poster holds a link, `https://…/check-in?d=CODE`. The app saves the scan on the phone first, then sends it to `POST /me/check-ins`. Without a connection it stays saved and goes out when the phone is back online: at once while the app is open, by a background task on Android, or the next time the app is opened. The server decides whether the visit counts, using the membership on the day of the scan.

**Entry QR.** This is the fallback for a member who cannot scan the poster. The code is generated on the backend. The phone only draws the picture. `GET /me/entry-code` returns a short-lived `payload` and `expiresAt`, or a reason the member cannot enter. The app turns that `payload` string into a QR image. It does not invent the code, and it does not decide whether the member is allowed in.

The server checks, in order:

1. The account is enabled. If it is disabled, the response is `available: false` and `reason: "account_disabled"`.
2. The membership is current: status `active`, and `expiresOn` is still in the future. Expired returns `membership_expired`. Inactive, or not yet started, returns `membership_inactive`.
3. If both pass, the server mints a new one-time payload and an `expiresAt` a short time ahead. The app draws that payload as a QR code and asks for a fresh one about five seconds before it expires.

An open or pending fee does not hide the QR on its own. The door follows the membership. If the gym wants unpaid fees to block entry, staff or a billing job marks that membership `expired` or `inactive` first. The next entry-code request then returns `available: false` with that reason, and the scan below rejects the code as well.

**At the desk.** Reception scans the image in the web app and sends the payload to `POST /attendance/check-in`. The server does not trust the phone. It accepts the visit only when all of these are still true: the payload matches a code that has not expired, that code has not been used, the account is enabled, and the membership is still current. A second scan of the same image does not create a second visit. A success writes one attendance row, which is what the member later sees under check-in history.

## Conventions

**Auth.** `POST /auth/login` returns a bearer token. Every other route except forgot-password and reset-password sends `Authorization: Bearer <token>`. A `401` clears the session and returns the member to sign-in. The app ignores the response body on `401` and shows “Your session expired. Sign in again.”

**JSON.** Requests with a body use `Content-Type: application/json`. Responses are JSON. `204` responses have no body.

**Errors.** Any non-OK status other than `401` is read as:

```json
{ "message": "Human readable text shown in the app", "code": "machine_code" }
```

`message` is what the member sees. `code` is a stable string. The app treats `account_disabled` on `GET /me` as a blocked account.

**Pages.** List routes that take `cursor` return:

```json
{ "items": [], "nextCursor": "opaque-or-null" }
```

Omit `cursor` for the first page. `nextCursor: null` means there are no more rows. The server chooses the page size. Cursors are opaque; the app sends them back unchanged.

**Money.** Amounts are numbers in major currency units (`8000` means 8,000). `currencyCode` is an ISO 4217 code. The member app uses `PKR`.

**Dates.** Calendar dates are `YYYY-MM-DD`. Instants are ISO 8601 UTC, for example `2026-09-30T15:10:00.000Z`. For an offer whose `endsOn` is a date only, the app treats it as valid through `23:59:59.999Z` that day.

**Idempotency.** `POST /me/payments` and `POST /me/orders` send `Idempotency-Key`. Repeating the same key with the same member must return the original result and must not charge, invoice, or decrement stock again.

**Member scope.** A token only reads and writes that member’s profile, logs, invoices, cart, and orders. Another member’s ids return `404`.

## Account

| Method | Path | Body | Response |
| --- | --- | --- | --- |
| POST | `/auth/login` | `{ "email", "password" }` | `{ "token", "profile" }` |
| POST | `/auth/register` | `{ "name", "email", "phone", "password", "gymCode" }` | `{ "token", "profile" }` |
| POST | `/auth/logout` | none | `204` |
| POST | `/auth/password/forgot` | `{ "email" }` | `204` |
| POST | `/auth/password/reset` | `{ "token", "password" }` | `204` |
| GET | `/me` | | `MemberProfile` |
| PATCH | `/me` | `{ "name", "email", "phone" }` | `MemberProfile` |
| DELETE | `/me` | `{ "password" }` | `204` |
| GET | `/me/membership` | | `MembershipSummary` |

`MemberProfile`:

```json
{
  "id": "mem_maya",
  "memberCode": "GF-1042",
  "name": "Maya Chen",
  "email": "member@gymflow.test",
  "phone": "+1 555 014 2048",
  "accountStatus": "active",
  "assignedTrainerName": "Jordan Hale",
  "gymName": "GymFlow Demo",
  "standalone": false
}
```

`accountStatus` is `active` or `disabled`. Login for a disabled member still returns a profile with `accountStatus: "disabled"` and a token. The app then shows the blocked screen and does not open the tabs. `GET /me` for that token returns `403` with `code: "account_disabled"`.

`gymCode` is optional. Without it the account is personal: `standalone` is `true`, and the app shows only workouts and health logs.

The same email can belong to members of different gyms. If the password matches more than one, login returns `409` with `code: "gym_required"` and `gyms: [{ "id", "name" }]`. The app asks which one and repeats the login with `gymId`.

`DELETE /me` erases the profile, logs and sessions. Past visits and payments stay without a name. A wrong password is `403`.

Wrong email or password is `401` with `code: "invalid_credentials"`. Use the same message for unknown emails and bad passwords. Passwords are stored as hashes. Reset tokens are the app codes staff hand out. They expire after 48 hours and are single use. `POST /auth/password/reset` with a bad token is `400` and `code: "invalid_token"`.

`MembershipSummary`:

```json
{
  "planName": "Unlimited monthly",
  "status": "active",
  "startsOn": "2026-01-06",
  "expiresOn": "2027-01-06",
  "amountDue": 8000,
  "currencyCode": "PKR",
  "nextDueOn": "2026-10-06",
  "entryAvailable": true,
  "entryUnavailableReason": null
}
```

`status` is `active`, `expired`, or `inactive`. `entryUnavailableReason` is `membership_expired`, `account_disabled`, or `membership_inactive`, and is `null` when `entryAvailable` is true. `startsOn` and `expiresOn` are `null` until the gym starts a plan. `amountDue` is the sum of invoices the member can still pay. `nextDueOn` is the earliest open due date, or `null`.

`PATCH /me` updates name, email, and phone only. Plan, trainer, and account status are staff fields.

## Entry

| Method | Path | Response |
| --- | --- | --- |
| GET | `/me/entry-code` | `EntryPass` |
| POST | `/me/check-ins` | `DeskCheckIn`, `201` for a new visit and `200` for one already recorded |
| GET | `/me/attendance?cursor=` | page of `AttendanceRecord` |

A desk scan sends:

```json
{ "id": "uuid made by the phone", "code": "value of d in the poster link", "scannedAt": "2027-01-05T10:00:00.000Z", "sentAt": "2027-01-05T13:00:00.000Z" }
```

and gets back `{ "id": "…", "checkedInAt": "…", "alreadyCheckedIn": false }`. Both times come from the phone, and the server uses only the gap between them. Sending the same `id` again returns the same visit, and so does any scan within 2 hours of another visit. The app keeps a scan after no reply, `401`, `429` or `5xx`, and drops it after any other refusal: `wrong_desk_code`, `membership_expired`, `membership_inactive`, `scan_too_old` (over 7 days) or `invalid_scan`.

When the member may enter:

```json
{ "available": true, "payload": "GF-1042:token", "expiresAt": "2026-09-30T15:11:00.000Z" }
```

Otherwise:

```json
{ "available": false, "reason": "membership_expired" }
```

`reason` uses the same three values as `entryUnavailableReason`.

The app draws `payload` as a QR code and requests a new code about 5 seconds before `expiresAt`. Each response must be a new short-lived code. The server decides validity. The phone does not.

Staff scan is not a member route. The web app needs `POST /attendance/check-in` with the scanned payload. Accept it only when the code is unexpired, unused, the account is enabled, and the membership is current. Record member, date, and time once. A second scan of the same payload does not create a second visit. Those visits are what `GET /me/attendance` returns, newest first.

`AttendanceRecord`: `{ "id", "checkedInAt" }`.

## Billing

| Method | Path | Body | Response |
| --- | --- | --- | --- |
| GET | `/me/invoices?cursor=` | | page of `Invoice` |
| GET | `/me/payments?cursor=` | | page of `PaymentRecord` |
| GET | `/me/offers` | | `Offer[]` |
| GET | `/me/payment-options` | | `PaymentOptions` |
| GET | `/me/payment-methods` | | `PaymentMethod[]` |
| POST | `/me/payment-methods/setup` | none | `{ "url" }` |
| DELETE | `/me/payment-methods/:id` | | `204` |
| POST | `/me/payments` | see below | `PaymentRecord` |
| GET | `/me/autopay` | | `AutopaySettings` |
| PUT | `/me/autopay` | `{ "enabled", "consent" }` | `AutopaySettings` |

`Invoice`: `id`, `number`, `issuedOn`, `dueOn`, `total`, `amountDue`, `currencyCode`, `status`, `description`. `status` is `unpaid`, `paid`, `pending`, or `failed`. The member can open pay only for `unpaid` and `failed`.

`PaymentRecord`: `id`, `invoiceId`, `amount`, `currencyCode`, `status`, `paidAt`, `reference`. `status` is `pending`, `successful`, or `failed`. `paidAt` and `reference` are `null` until the provider confirms the charge. `reference` is the provider charge id, not a card number.

`Offer`: `id`, `description`, `discountLabel`, `percentOff`, `startsOn`, `endsOn`, `eligible`. The app only offers an eligible row whose date window includes today. The server must reject an expired or ineligible `offerId` even if the client sends one.

`PaymentOptions`:

```json
{
  "cards": false,
  "invoices": [{ "id": "raast", "label": "Raast", "instructions": "Send to Raast ID …", "needsReference": true }],
  "orders": [{ "id": "cash", "label": "Pay at the front desk", "instructions": "Pay when you visit.", "needsReference": false }]
}
```

These are the ways to pay the gym directly. Send the option `id` as `paymentMethodId`, plus `reference` when `needsReference` is true. The payment stays `pending` until staff confirm the money, and turns `failed` if they reject it. The app hides saved cards and autopay while `cards` is `false`.

`PaymentMethod`: `id`, `brand`, `last4`, `expMonth`, `expYear`. This is all the app stores and displays. Full PAN and CVV never appear in a request or response.

`POST /me/payment-methods/setup` returns a provider-hosted URL. The app opens it in the browser and then reloads `GET /me/payment-methods`. The new method must already be saved when that browser session closes after a successful setup. Cancelling the browser adds nothing.

`POST /me/payments` body:

```json
{
  "invoiceId": "inv_1008",
  "paymentMethodId": "pm_visa",
  "offerId": "offer_autumn",
  "reference": null
}
```

`offerId` may be `null`. Header: `Idempotency-Key`.

Mark the invoice paid only after the provider confirms the charge. A failed charge leaves the invoice payable and returns `status: "failed"` so the member can retry with the same idempotency key. A confirmed retry returns the original payment.

`AutopaySettings`:

```json
{
  "enabled": false,
  "amount": 8000,
  "currencyCode": "PKR",
  "frequency": "monthly",
  "nextChargeOn": "2026-10-06",
  "consentedAt": null
}
```

`PUT /me/autopay` with `enabled: true` requires `consent: true`. Reject it with `400` and `code: "consent_required"` otherwise. Store `consentedAt`. `enabled: false` stops future scheduled charges and clears `consentedAt`. It does not void invoices that are already due. `amount`, `frequency`, and `nextChargeOn` come from the membership, not from the phone. The app will not offer the switch until amount is greater than 0 and frequency and next charge date are present.

Once cards are enabled, provider webhooks are required. A payment is `successful` only after the provider says so. Duplicate webhook deliveries must not create a second payment.

## Health

| Method | Path | Body | Response |
| --- | --- | --- | --- |
| GET | `/me/health/weights?cursor=` | | page of `WeightEntry`, oldest date first |
| POST | `/me/health/weights` | `{ "recordedOn", "weightKg" }` | `WeightEntry` |
| PATCH | `/me/health/weights/:id` | `{ "recordedOn", "weightKg" }` | `WeightEntry` |
| DELETE | `/me/health/weights/:id` | | `204` |
| GET | `/me/health/calories?cursor=` | | page of `CalorieEntry`, newest date first |
| POST | `/me/health/calories` | `{ "recordedOn", "food", "calories" }` | `CalorieEntry` |
| PATCH | `/me/health/calories/:id` | `{ "recordedOn", "food", "calories" }` | `CalorieEntry` |
| DELETE | `/me/health/calories/:id` | | `204` |
| GET | `/me/health/sharing` | | `{ "sharedWithTrainer": false }` |
| PUT | `/me/health/sharing` | `{ "sharedWithTrainer": true }` | same object |

`WeightEntry` is `id`, `recordedOn`, `weightKg`. `CalorieEntry` is `id`, `recordedOn`, `food`, `calories`. `recordedOn` is `YYYY-MM-DD`. The app totals calories for each date on the device, so every entry for a day must be returned, not a pre-summed row.

Logs are private. `sharedWithTrainer: false` means the assigned trainer’s web API must not return them. Turning sharing off hides them again. Reports must not include individual health logs.

## Shop

| Method | Path | Body | Response |
| --- | --- | --- | --- |
| GET | `/products?cursor=&q=` | | page of `Product` |
| GET | `/products/:id` | | `Product` |
| GET | `/me/cart` | | `Cart` |
| PUT | `/me/cart` | `{ "items": [{ "productId", "quantity" }] }` | `Cart` |
| POST | `/me/orders` | `{ "offerId", "paymentMethodId" }` | `Order` |
| GET | `/me/orders?cursor=` | | page of `Order` |

`q` is an optional case-insensitive name search. Unknown `q` is omitted.

`Product`: `id`, `name`, `description`, `imageUrl`, `price`, `currencyCode`, `stock`. `imageUrl` may be `null`. `stock` is the current available count. Out-of-stock products stay in the catalog with `stock: 0`.

`Cart`:

```json
{
  "items": [
    {
      "productId": "prod_creatine",
      "name": "Creatine monohydrate",
      "quantity": 1,
      "unitPrice": 4500,
      "currencyCode": "PKR",
      "stock": 20
    }
  ],
  "discount": 0,
  "total": 4500,
  "currencyCode": "PKR"
}
```

`PUT /me/cart` replaces the cart. Quantity `0` removes a line. Reject a quantity above `stock` with `400` and `code: "insufficient_stock"`.

`POST /me/orders` uses `Idempotency-Key`. `offerId` may be `null`. Apply the offer on the server, charge the saved method, decrement stock only after the provider confirms payment, and clear the cart. An empty cart is `400` with `code: "empty_cart"`. A missing method is `400` with `code: "payment_method_required"`.

`Order`: `id`, `placedAt`, `total`, `currencyCode`, `paymentStatus`, `fulfilmentStatus`, `items`. `paymentStatus` is `pending`, `successful`, or `failed`. `fulfilmentStatus` is `pending`, `processing`, `fulfilled`, or `cancelled`. `items` are `{ "name", "quantity" }`. A failed payment does not fulfil the order. Retrying with the same idempotency key returns the same order.

## Videos

| Method | Path | Response |
| --- | --- | --- |
| GET | `/videos/categories` | `string[]` |
| GET | `/videos?cursor=&category=` | page of `WorkoutVideo` |
| GET | `/videos/:id` | `WorkoutVideo` |

Only published videos are returned. `category` filters to one category string from `/videos/categories`. Omit it for all published videos.

`WorkoutVideo`: `id`, `title`, `description`, `category`, `thumbnailUrl`, `streamUrl`. `thumbnailUrl` may be `null`. `streamUrl` is an HTTPS stream or a YouTube watch URL (`youtube.com/watch?v=`, `youtu.be/`, `/embed/`, or `/shorts/`). The app plays it in place and does not download the file first.

## What is not connected yet

The Forma Gym backend implements everything above except card payments and autopay, which need a merchant account with a payment provider. Until then it answers `cards: false`, an empty list of payment methods, and `400 cards_unavailable` for card setup.

## Switching the app off the mock

Set `EXPO_PUBLIC_USE_MOCK` empty and set `EXPO_PUBLIC_API_URL` to the service origin. Rebuild the native app after changing those values. While the mock flag is `true` or `1`, the phone never calls this API.
