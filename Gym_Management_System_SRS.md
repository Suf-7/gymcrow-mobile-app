# Gym Management System — Software Requirements Specification

## 1. Summary

The system helps a gym manage members, fees, attendance, employees, and member services in one place.

It has two connected applications:

- **Gym Management Web App:** Built with React and Express. Used by admins, trainers, and receptionists.
- **Client Mobile App:** Built with Flutter and Express. Used by gym members.

Both applications use a shared Express backend so membership, payment, attendance, and shop records stay consistent.

The goals are to reduce manual work, make payments and check-ins easier, and give members convenient access to gym services.

## 2. User Roles

| Role | Application | Basic permissions |
| --- | --- | --- |
| Admin | Web app | Manage members, membership plans, staff accounts and roles, payments, reports, shifts, offers, products, orders, and workout videos. Disable and reactivate accounts. |
| Trainer | Web app | View assigned members and their attendance. View health logs that members choose to share. Upload and manage their own workout videos. View assigned shifts and record shift start/end times. |
| Receptionist | Web app | Add and edit member profiles, assign existing plans, renew memberships, record payments, issue invoices, and scan check-in QR codes. View assigned shifts and record shift start/end times. |
| Member | Mobile app | Manage their own health logs, view fees and offers, manage card payments, display an entry QR code, purchase supplements, and watch published videos. |

Admins control staff access. Receptionists cannot change staff roles or plan prices. Trainers cannot manage billing or gym-wide financial reports. Members can access only their own private records.

## 3. Gym Management Web App (React + Express)

### 3.1 Login and Access

- Staff can log in, log out, and reset a forgotten password.
- Each role sees only the pages and actions it is allowed to use.
- Disabling a staff account blocks further access.

### 3.2 Member Management

- Admins and receptionists can add, search, view, and edit member profiles.
- Each profile includes a unique member ID, name, contact details, assigned trainer, membership plan, start date, expiry date, and account status.
- Admins can disable and reactivate members. Disabling keeps historical records and blocks account access and check-ins.
- Admins can create, edit, and deactivate membership tiers/plans with a name, price, duration, and included benefits.
- Staff can assign an available plan, renew a membership, and view membership history.
- Plan price changes apply to future charges and do not change existing invoices.
- Admins can assign trainers to members.

### 3.3 Fee Management

- Staff can view amounts due, due dates, payment history, and overdue fees for each member.
- Authorized staff can record cash or other supported manual payments with an amount, date, method, and reference.
- The system generates a numbered invoice showing the member, charges, total, due date, and payment status.
- Staff can download or print invoices and payment receipts.
- Staff can monitor automatic card payments, including upcoming charges and pending, successful, or failed attempts.
- A payment is marked successful only after confirmation from the payment provider. Repeated confirmations must not create duplicate payments.
- Failed automatic payments remain due and are shown to staff and the member.
- Admins can correct payment records with a reason; the system keeps a history of changes.

### 3.4 Attendance and QR Check-ins

- The system generates a short-lived QR code for an eligible member to display in the mobile app.
- Admins and receptionists can scan the code using a camera-enabled device through the web app.
- The system accepts a check-in only when the code is valid and the member account is enabled with a current membership.
- Expired or already-used codes are rejected with a clear message.
- A successful scan records the member, date, and time. Repeated scans of the same code must not create duplicate check-ins.
- Authorized staff can view attendance history and filter it by member or date range.

### 3.5 Reports and Analytics

- Admins can view membership revenue, shop revenue, total collected payments, and unpaid membership fees for a selected date range.
- Revenue totals use confirmed payments and account for recorded refunds.
- Admins can view attendance totals and trends by day, week, or month.
- Admins can view active, expired, and disabled member counts. An active member has an enabled account and a current membership.
- Admins can export report data as CSV.

### 3.6 Employee Management

- Admins can add, edit, and disable employee profiles and assign a staff role.
- Employee profiles include a name, contact details, role, and employment status.
- Admins can create and update shift schedules with an employee, date, start time, and end time.
- Employees can view their own shifts and record actual start and end times.
- Admins can review shift records and correct them with a reason.

### 3.7 Shop and Promotional Offers

- Admins can add, edit, and deactivate supplement products with a name, description, image, price, and available stock.
- Admins can view orders, payment status, and member details needed to fulfil an order, and update its fulfilment status.
- The system prevents confirmed orders from exceeding available stock.
- Admins can publish offers with a description, eligibility rules, validity dates, and any applicable discount.
- Expired or ineligible offers cannot be applied to a charge or purchase.

### 3.8 Workout Content Library

- Admins and trainers can upload workout videos with a title, description, and category.
- Trainers can edit their own uploads. Admins can manage all videos and publish or unpublish them.
- Only published videos appear in the member app.

## 4. Client Mobile App (Flutter + Express)

### 4.1 Account Access

- Members can log in, log out, reset their password, and update their contact details.
- Members can view their current membership plan, status, and expiry date.

### 4.2 Health Tracking

- Members can add, edit, and delete weight entries with a date and weight.
- Members can view weight history and a progress chart.
- Members can add, edit, and delete calorie entries with a date, food description, and calorie amount.
- The app shows the total calories logged for each day and past daily totals.
- Health logs are private by default. Members can allow or revoke access for their assigned trainer.

### 4.3 Billing and Subscriptions

- Members can view their plan, current fees, due dates, invoices, and payment history.
- Members can pay outstanding fees using a supported card payment method.
- Members can view current promotional offers and use eligible offers before confirming a payment.
- Members can securely add, update, or remove a saved payment method through the payment provider.
- Members can enable automatic card payments after reviewing the amount, billing frequency, and next charge date and giving consent.
- Members can turn off automatic payments to stop future scheduled charges. Existing unpaid fees remain due.
- The app shows payment success or failure and allows members to retry a failed payment.

### 4.4 Attendance

- Eligible members can display a dynamic entry QR code that refreshes automatically before it expires.
- The app shows a clear reason when entry is unavailable, such as an expired membership.
- Members can view their check-in history.

### 4.5 E-commerce Shop

- Members can browse supplements and view their details, price, and stock availability.
- Members can add products to a cart and change quantities or remove items.
- Checkout shows the items, quantities, discounts, and final total before payment.
- Members can pay through a supported card payment method and receive an order confirmation after successful payment.
- Members can view past orders and current payment and fulfilment status.

### 4.6 Content Library

- Members can browse published workout videos and filter them by category.
- Members can open a video, view its description, and play it with standard playback controls.

## 5. Non-Functional Requirements

### 5.1 Payment Security

- Card entry and storage must be handled by a payment provider. The system stores payment tokens and transaction references, never full card details or CVV values.
- Payments and other sensitive requests must use HTTPS.
- The backend must verify payment confirmations and prevent duplicate charges, payments, and orders when requests are repeated.
- Automatic payments require member consent and must stop after that consent is withdrawn.

### 5.2 Data Privacy and Access

- The backend must enforce role permissions for every request, including requests made outside the app interface.
- Passwords must be stored as secure hashes.
- Personal, billing, and health data must be visible only to authorized users. Gym-wide reports must not expose individual health logs.
- The system must record important changes to roles, member status, payments, and shift records with the user and time of the change.
- Member and payment records must be backed up regularly and support recovery.

### 5.3 Performance

- Target a response time of two seconds or less for common page loads and QR validation under normal operating load, excluding external payment processing and video buffering.
- Large member lists, attendance records, and order histories must use pagination.
- Video playback must use streaming so members do not have to download the full video before watching.
- The apps must show loading states and clear network errors. A failed request must not appear successful.

## 6. Reference Links

| Reference | Link |
| --- | --- |
| Web app designs | To be added |
| Mobile app designs | To be added |
| System architecture | To be added |
| Database design | To be added |
| API documentation | To be added |
| Payment provider documentation | To be added |
