import { createPiece, PieceAuth, Property } from '@activepieces/pieces-framework';
import { PieceCategory } from '@activepieces/shared';
import { validateListmonkAuth } from './common/client';
import { upsertSubscriberAction } from './actions/upsert-subscriber';
import { getSubscriberByEmailAction } from './actions/get-subscriber-by-email';
import { addSubscriberToListAction } from './actions/add-subscriber-to-list';
import { removeSubscriberFromListAction } from './actions/remove-subscriber-from-list';
import { sendTransactionalEmailAction } from './actions/send-transactional-email';
import { listmonkWebhookEventTrigger } from './triggers/listmonk-webhook-event';

export const listmonkAuth = PieceAuth.CustomAuth({
  description:
    'Create an API user/token in Listmonk (Admin > Users). Use your Listmonk base URL and API credentials.',
  props: {
    baseUrl: Property.ShortText({
      displayName: 'Listmonk Base URL',
      description: 'For example: https://listmonk.gardenofpeaceproject.org',
      required: true,
    }),
    username: Property.ShortText({
      displayName: 'API Username',
      required: true,
    }),
    token: PieceAuth.SecretText({
      displayName: 'API Token',
      required: true,
    }),
  },
  required: true,
  validate: async ({ auth }) => {
    return validateListmonkAuth(auth as { baseUrl: string; username: string; token: string });
  },
});

export const listmonk = createPiece({
  displayName: 'Listmonk',
  description: 'Manage Listmonk subscribers, list memberships, and transactional emails.',
  auth: listmonkAuth,
  minimumSupportedRelease: '0.58.0',
  logoUrl: 'https://raw.githubusercontent.com/knadh/listmonk/master/static/images/logo.svg',
  categories: [PieceCategory.MARKETING],
  authors: ['nnunley'],
  actions: [
    upsertSubscriberAction,
    getSubscriberByEmailAction,
    addSubscriberToListAction,
    removeSubscriberFromListAction,
    sendTransactionalEmailAction,
  ],
  triggers: [listmonkWebhookEventTrigger],
});
