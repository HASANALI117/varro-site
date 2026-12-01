/** Home servers live at any address, so these routes are open to every origin. They use no cookies. */
const HEADERS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type',
};

export const json = (body: unknown, status = 200) => Response.json(body, { status, headers: HEADERS });
export const preflight = () => new Response(null, { status: 204, headers: HEADERS });
