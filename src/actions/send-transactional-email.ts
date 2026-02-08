import { createAction, Property } from '@activepieces/pieces-framework';
import { extractListmonkAuth, sendTransactionalEmail } from '../common/client';
import { listmonkAuth } from '../index';

export const sendTransactionalEmailAction = createAction({
  auth: listmonkAuth,
  name: 'send_transactional_email',
  displayName: 'Send Transactional Email',
  description: 'Sends a transactional email using Listmonk /api/tx.',
  props: {
    payload: Property.Json({
      displayName: 'Payload',
      description: 'Raw JSON payload to send to /api/tx.',
      required: true,
      defaultValue: {
        subscriber_email: 'donor@example.org',
        template_id: 1,
        data: {
          first_name: 'Community',
        },
      },
    }),
  },
  async run(context) {
    return sendTransactionalEmail(
      extractListmonkAuth(context.auth),
      context.propsValue.payload as Record<string, unknown>,
    );
  },
});
