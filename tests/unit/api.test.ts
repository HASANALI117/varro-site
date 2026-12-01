import { expect, test } from 'vitest';

import { GET as getPin } from '@/app/api/pins/[id]/route';
import { OPTIONS, POST as postPin } from '@/app/api/pins/route';
import { GET as getPlan } from '@/app/api/servers/[id]/plan/route';

const params = <T>(value: T) => ({ params: Promise.resolve(value) });

test('POST /api/pins returns a code, open to any origin', async () => {
  const res = await postPin(
    new Request('http://x/api/pins', {
      method: 'POST',
      body: JSON.stringify({ serverId: 'srv-api', serverName: 'Den' }),
    }),
  );
  expect(res.status).toBe(201);
  expect(res.headers.get('Access-Control-Allow-Origin')).toBe('*');
  const body = await res.json();
  expect(body.code).toMatch(/^[A-Z2-9]{4}$/);

  const status = await getPin(new Request('http://x'), params({ id: body.id }));
  expect(await status.json()).toEqual({ status: 'pending' });
});

test('POST /api/pins rejects a missing server id', async () => {
  const res = await postPin(new Request('http://x/api/pins', { method: 'POST', body: '{}' }));
  expect(res.status).toBe(400);
});

test('unknown PIN is 404; unlinked server has no plan', async () => {
  expect((await getPin(new Request('http://x'), params({ id: 'nope' }))).status).toBe(404);
  const plan = await getPlan(new Request('http://x'), params({ id: 'srv-none' }));
  expect(await plan.json()).toEqual({ linked: false, product: null, billing: null, renewsAt: null });
});

test('OPTIONS is a CORS preflight', () => {
  const res = OPTIONS();
  expect(res.status).toBe(204);
  expect(res.headers.get('Access-Control-Allow-Origin')).toBe('*');
});

test('POST /api/pins rejects non-JSON and blank names', async () => {
  const post = (body: string) => postPin(new Request('http://x/api/pins', { method: 'POST', body }));
  expect((await post('not json')).status).toBe(400);
  expect((await post(JSON.stringify({ serverId: 'srv', serverName: '   ' }))).status).toBe(400);
});
