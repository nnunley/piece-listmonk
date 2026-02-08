import {
  AuthenticationType,
  HttpMethod,
  HttpRequest,
  httpClient,
} from '@activepieces/pieces-common';

export type ListmonkAuthType = {
  baseUrl: string;
  username: string;
  token: string;
};

export function extractListmonkAuth(auth: unknown): ListmonkAuthType {
  const wrapped = auth as { props?: ListmonkAuthType };
  if (wrapped?.props?.baseUrl && wrapped?.props?.username && wrapped?.props?.token) {
    return wrapped.props;
  }
  return auth as ListmonkAuthType;
}

type ListmonkEnvelope<T> = {
  data?: T;
  message?: string;
};

type ListmonkSubscriber = {
  id: number;
  email: string;
  name?: string;
  status?: string;
  lists?: number[];
  attribs?: Record<string, unknown>;
};

type ListmonkSearchResponse = {
  results?: ListmonkSubscriber[];
};

function normalizeBaseUrl(baseUrl: string): string {
  return baseUrl.replace(/\/$/, '');
}

function request(auth: ListmonkAuthType, method: HttpMethod, path: string, body?: unknown, queryParams?: Record<string, string>) {
  const httpRequest: HttpRequest = {
    method,
    url: `${normalizeBaseUrl(auth.baseUrl)}${path}`,
    authentication: {
      type: AuthenticationType.BASIC,
      username: auth.username,
      password: auth.token,
    },
    headers: {
      'Content-Type': 'application/json',
    },
    body,
    queryParams,
  };

  return httpClient.sendRequest<ListmonkEnvelope<unknown>>(httpRequest);
}

export async function validateListmonkAuth(auth: ListmonkAuthType): Promise<{ valid: true } | { valid: false; error: string }> {
  try {
    const response = await request(auth, HttpMethod.GET, '/api/lists', undefined, {
      page: '1',
      per_page: '1',
    });
    if (response.status >= 200 && response.status < 300) {
      return { valid: true };
    }
    return { valid: false, error: `Listmonk validation failed with status ${response.status}.` };
  } catch (e) {
    const message = e instanceof Error ? e.message : 'Unknown Listmonk error.';
    return { valid: false, error: `Listmonk validation failed: ${message}` };
  }
}

export async function findSubscriberByEmail(auth: ListmonkAuthType, email: string): Promise<ListmonkSubscriber | null> {
  const safeEmail = email.replace(/'/g, "\\'").toLowerCase();
  const response = await request(auth, HttpMethod.GET, '/api/subscribers', undefined, {
    query: `email='${safeEmail}'`,
    page: '1',
    per_page: '1',
  });

  const body = response.body as ListmonkEnvelope<ListmonkSearchResponse>;
  return body.data?.results?.[0] ?? null;
}

export async function createSubscriber(auth: ListmonkAuthType, payload: Record<string, unknown>) {
  const response = await request(auth, HttpMethod.POST, '/api/subscribers', payload);
  return response.body;
}

export async function updateSubscriber(auth: ListmonkAuthType, subscriberId: number, payload: Record<string, unknown>) {
  const response = await request(auth, HttpMethod.PUT, `/api/subscribers/${subscriberId}`, payload);
  return response.body;
}

export async function sendTransactionalEmail(auth: ListmonkAuthType, payload: Record<string, unknown>) {
  const response = await request(auth, HttpMethod.POST, '/api/tx', payload);
  return response.body;
}
