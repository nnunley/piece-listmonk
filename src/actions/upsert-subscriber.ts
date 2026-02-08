import { createAction, Property } from '@activepieces/pieces-framework';
import {
  createSubscriber,
  extractListmonkAuth,
  findSubscriberByEmail,
  updateSubscriber,
} from '../common/client';
import { listmonkAuth } from '../index';

function parseListIds(input?: string): number[] | undefined {
  if (!input) {
    return undefined;
  }
  const listIds = input
    .split(',')
    .map((value) => Number(value.trim()))
    .filter((value) => Number.isInteger(value) && value > 0);
  return listIds.length > 0 ? listIds : undefined;
}

export const upsertSubscriberAction = createAction({
  auth: listmonkAuth,
  name: 'upsert_subscriber',
  displayName: 'Upsert Subscriber',
  description: 'Creates a subscriber if missing, otherwise updates the existing subscriber.',
  props: {
    email: Property.ShortText({
      displayName: 'Email',
      required: true,
    }),
    name: Property.ShortText({
      displayName: 'Name',
      required: false,
    }),
    status: Property.StaticDropdown({
      displayName: 'Status',
      required: false,
      defaultValue: 'enabled',
      options: {
        disabled: false,
        options: [
          { label: 'Enabled', value: 'enabled' },
          { label: 'Disabled', value: 'disabled' },
          { label: 'Blocklisted', value: 'blocklisted' },
        ],
      },
    }),
    listIdsCsv: Property.LongText({
      displayName: 'List IDs (comma-separated)',
      description: 'Optional list IDs to assign, for example: 1,2,7',
      required: false,
    }),
    attributes: Property.Object({
      displayName: 'Attributes',
      required: false,
    }),
    preconfirm: Property.Checkbox({
      displayName: 'Preconfirm',
      description: 'Marks the subscriber as confirmed without requiring opt-in confirmation.',
      required: false,
      defaultValue: true,
    }),
  },
  async run(context) {
    const auth = extractListmonkAuth(context.auth);
    const existing = await findSubscriberByEmail(auth, context.propsValue.email);
    const lists = parseListIds(context.propsValue.listIdsCsv);

    const payload: Record<string, unknown> = {
      email: context.propsValue.email.toLowerCase(),
      name: context.propsValue.name,
      status: context.propsValue.status,
      lists,
      attribs: context.propsValue.attributes,
      preconfirm: context.propsValue.preconfirm,
    };

    const cleanedPayload = Object.fromEntries(
      Object.entries(payload).filter(([, value]) => value !== undefined && value !== null),
    );

    if (existing) {
      const updated = await updateSubscriber(auth, existing.id, cleanedPayload);
      return {
        operation: 'updated',
        subscriberId: existing.id,
        result: updated,
      };
    }

    const created = await createSubscriber(auth, cleanedPayload);
    return {
      operation: 'created',
      result: created,
    };
  },
});
