import { createAction, Property } from '@activepieces/pieces-framework';
import {
  extractListmonkAuth,
  findSubscriberByEmail,
  updateSubscriber,
} from '../common/client';
import { listmonkAuth } from '../index';

export const removeSubscriberFromListAction = createAction({
  auth: listmonkAuth,
  name: 'remove_subscriber_from_list',
  displayName: 'Remove Subscriber from List',
  description: 'Removes an existing subscriber from a Listmonk list by list ID.',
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

    const removeListId = Number(context.propsValue.listId);
    const currentLists = subscriber.lists ?? [];
    const newLists = currentLists.filter((id) => id !== removeListId);
    const result = await updateSubscriber(auth, subscriber.id, { lists: newLists });

    return {
      subscriberId: subscriber.id,
      lists: newLists,
      result,
    };
  },
});
