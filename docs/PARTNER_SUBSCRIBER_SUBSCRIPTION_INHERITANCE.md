# Partner dashboard — subscriber subscription inheritance

This document describes the "Add Subscriber" flow on `/partners/dashboard` after the change that lets a
partner admin choose **how** a new subscriber receives subscription access.

## The two options

When a partner admin clicks **Add Subscriber**, after entering the subscriber's details they must pick one:

| Option | Label in UI | Meaning |
| --- | --- | --- |
| `full` | *Inherit full subscription on the partner account* | The subscriber shares the partner account's own subscription window (partner subscription start → partner subscription expiry). |
| `duration` | *Define a duration inside your subscription period* | A shorter window that starts today and must end on or before the partner subscription expiry. |

Both options are bounded by the partner account's own subscription period. The admin cannot grant access that
outlives the partner subscription, and cannot grant a duration longer than the time left on it.

## Where the partner window comes from

`GET partners/get-details` (mapped to `CommercialPartner`) is now expected to carry:

```jsonc
{
  "defaultSubscriptionPlanName": "Corporate All-Access Bundle",
  "defaultBillingCycle": "Annual",              // optional, display only
  "subscriptionStartDate": "2026-01-01",        // partner's own subscription start
  "subscriptionEndDate": "2027-06-30"           // partner's own subscription expiry
}
```

The UI falls back gracefully when these fields are absent: it derives an **estimated** window from
`createdAt + defaultBillingCycle` and flags it in the modal with an "Estimated period" badge. Sending the real
dates removes the estimate.

## Request payload — `POST partners/create-subscriber`

```jsonc
{
  "firstName": "Ama",
  "lastName": "Mensah",
  "email": "ama@example.com",
  "phoneNumber": "+233240000000",

  // ── new subscription grant fields ──
  "subscriptionGrantMode": "full",              // "full" | "duration"
  "subscriptionStartDate": "2026-12-08",        // first day access is valid (today, or partner start if later)
  "subscriptionEndDate": "2027-06-30",          // last day of access, never after the partner expiry
  "durationInDays": 204,                        // inclusive length of the granted window
  "inheritsPartnerSubscription": true           // true only for "full"
}
```

Notes for the API:

- `subscriptionGrantMode: "full"` → the subscriber's `validUntil` must equal the partner's subscription expiry.
  `subscriptionStartDate` is the later of today and the partner's subscription start.
- `subscriptionGrantMode: "duration"` → `subscriptionEndDate` is `today + durationInDays` and must be `<=` the
  partner expiry. The API should reject (400) any grant that exceeds the partner's remaining period instead of
  silently clamping, so the UI and server stay consistent.
- `POST partners/update-subscriber` is unchanged: subscription access is not editable in place. Edit mode shows
  the current window read-only.

## Validation surfaced to the admin before saving

The modal renders a **Review before saving** panel showing the exact start date, end date and total days, a
coverage bar relative to the partner's remaining subscription time, inline errors (e.g. *"That duration
(360 days) exceeds the 204 days left on your partner subscription."*), and a required confirmation checkbox.
The **Add Subscriber** button stays disabled until the grant is valid and acknowledged.

## Implementation files

| File | Purpose |
| --- | --- |
| `utils/partnerSubscriptionWindow.ts` | Pure helpers: resolve the partner window, convert durations, build the grant preview + validation. |
| `components/PartnerSubscriberModal.vue` | The Add/Edit subscriber modal with the two-option chooser, live preview, and acknowledgement. |
| `pages/partners/dashboard/index.vue` | Loads partner details, passes the window into the modal, shows the real subscription window on the overview card. |
| `models/index.ts` | `PartnerSubscriptionGrantMode`, `PartnerSubscriberGrantPayload`, extended `CommercialPartner`. |
