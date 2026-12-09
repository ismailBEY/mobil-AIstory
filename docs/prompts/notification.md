# Notification Prompt

Follow `docs/modules/notification.md` and the notification rows in `docs/06-api-contracts.md`. Read only the signed-in user's notifications. Parse the JSON payload safely, show a localized fallback for unknown notification types, and mark an item read through its owner-scoped API endpoint. Show loading/error/retry/empty/success feedback. Do not claim push notifications are configured unless a push provider is actually connected.
