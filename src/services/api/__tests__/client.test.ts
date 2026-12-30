/// <reference types="jest" />
import { apiRequest, setAccessToken, setUnauthorizedHandler } from '@/src/services/api/client';

function reply(status: number, body: unknown) {
  globalThis.fetch = jest.fn(async () => ({ ok: status < 300, status, json: async () => body })) as unknown as typeof fetch;
}

describe('API client', () => {
  const expired = jest.fn();

  beforeEach(() => {
    process.env.EXPO_PUBLIC_API_URL = 'https://gym.test/api/';
    expired.mockClear();
    setAccessToken(null);
    setUnauthorizedHandler(expired);
  });

  it('shows the real reason when a sign-in is refused', async () => {
    reply(401, { message: 'Email or password is incorrect.', code: 'invalid_credentials' });
    await expect(apiRequest('/auth/login', { method: 'POST', body: {} })).rejects.toMatchObject({
      code: 'invalid_credentials',
      message: 'Email or password is incorrect.',
    });
    expect(expired).not.toHaveBeenCalled();
  });

  it('ends the session when a signed-in request is refused', async () => {
    setAccessToken('old');
    reply(401, { message: 'x', code: 'unauthorized' });
    await expect(apiRequest('/me')).rejects.toMatchObject({ code: 'unauthorized' });
    expect(expired).toHaveBeenCalledTimes(1);
  });

  it('passes on the gyms to choose from', async () => {
    reply(409, { message: 'Choose which gym to open.', code: 'gym_required', gyms: [{ id: 'a', name: 'A' }] });
    await expect(apiRequest('/auth/login', { method: 'POST', body: {} })).rejects.toMatchObject({
      code: 'gym_required',
      gyms: [{ id: 'a', name: 'A' }],
    });
  });
});
