import { createAction, Property } from '@activepieces/pieces-framework';
import {
  extractListmonkAuth,
  findSubscriberByEmail,
  updateSubscriber,
} from '../common/client';
import { listmonkAuth } from '../index';

export const addSubscriberToListAction = createAction({
  auth: listmonkAuth,
  name: 'add_subscriber_to_list',
  displayName: 'Add Subscriber to List',
  description: 'Adds an existing subscriber to a Listmonk list by list ID.',
  props: {
    email: Property.ShortText({
      displayName: 'Email',
      required: true,
    }),
    listId: Property.Number({
      displayName: 'List ID',
      required: true,
    }),
  },
  async run(context) {
    const auth = extractListmonkAuth(context.auth);
    const subscriber = await findSubscriberByEmail(auth, context.propsValue.email);
    if (!subscriber) {
      throw new Error(`Subscriber not found for email: ${context.propsValue.email}`);
    }

    const currentLists = subscriber.lists ?? [];
    const newLists = Array.from(new Set([...currentLists, Number(context.propsValue.listId)]));
    const result = await updateSubscriber(auth, subscriber.id, { lists: newLists });

    return {
      subscriberId: subscriber.id,
      lists: newLists,
      result,
    };
  },
});
