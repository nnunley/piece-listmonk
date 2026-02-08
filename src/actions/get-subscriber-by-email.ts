import { createAction, Property } from '@activepieces/pieces-framework';
import { extractListmonkAuth, findSubscriberByEmail } from '../common/client';
import { listmonkAuth } from '../index';

export const getSubscriberByEmailAction = createAction({
  auth: listmonkAuth,
  name: 'get_subscriber_by_email',
  displayName: 'Get Subscriber by Email',
  description: 'Finds a Listmonk subscriber using an exact email lookup.',
  props: {
    email: Property.ShortText({
      displayName: 'Email',
      required: true,
    }),
  },
  async run(context) {
    const subscriber = await findSubscriberByEmail(extractListmonkAuth(context.auth), context.propsValue.email);
    return subscriber;
  },
});
