import {
  createTrigger,
  Property,
  TriggerStrategy,
} from '@activepieces/pieces-framework';
import { listmonkAuth } from '../index';

const LISTMONK_EVENTS = [
  'subscriber.unsubscribed',
  'subscriber.disabled',
  'subscriber.enabled',
  'subscriber.confirmed',
];

export const listmonkWebhookEventTrigger = createTrigger({
  auth: listmonkAuth,
  name: 'listmonk_webhook_event',
  displayName: 'Listmonk Webhook Event',
  description: 'Triggers when a Listmonk webhook event is received.',
  type: TriggerStrategy.WEBHOOK,
  props: {
    eventTypes: Property.StaticMultiSelectDropdown<string>({
      displayName: 'Event Types',
      required: false,
      options: {
        disabled: false,
        options: LISTMONK_EVENTS.map((value) => ({ label: value, value })),
      },
    }),
  },
  sampleData: {
    event: 'subscriber.unsubscribed',
    data: {
      subscriber: {
        email: 'donor@example.org',
      },
    },
  },
  async onEnable() {
    return;
  },
  async onDisable() {
    return;
  },
  async run(context) {
    const payload = context.payload.body as Record<string, unknown>;
    const selectedEventTypes = (context.propsValue.eventTypes as string[] | undefined) ?? [];
    const incomingEvent = String(payload?.event ?? '');

    if (selectedEventTypes.length > 0 && !selectedEventTypes.includes(incomingEvent)) {
      return [];
    }

    return [
      {
        event: incomingEvent,
        payload,
      },
    ];
  },
});
