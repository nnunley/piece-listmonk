# Listmonk Activepieces Piece

Standalone Listmonk integration for self-hosted Activepieces.

## Included

- Auth: Listmonk base URL + API username/token (basic auth)
- Actions:
  - Upsert Subscriber
  - Get Subscriber by Email
  - Add Subscriber to List
  - Remove Subscriber from List
  - Send Transactional Email
- Trigger:
  - Listmonk Webhook Event (filters supported events)

## Local setup

```bash
npm install
npm run build
```

## Build and package

```bash
npm run pack:piece
```

This creates a `.tgz` archive that Activepieces can ingest.

## Publish to self-hosted Activepieces

```bash
export AP_API_KEY="ap_xxx"
export AP_API_URL="https://ap.gardenofpeaceproject.org/api"
npm run publish:ap
```

The publish script uploads your archive to `POST /v1/pieces`.

## Webhook trigger setup

1. Add the **Listmonk Webhook Event** trigger in an Activepieces flow.
2. Copy the generated webhook URL.
3. In Listmonk, configure a webhook to send events to that URL.
4. Select event filters in the trigger props if needed.

The trigger currently targets these Listmonk events:

- `subscriber.unsubscribed`
- `subscriber.disabled`
- `subscriber.enabled`
- `subscriber.confirmed`
