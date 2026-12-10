// Calls dev's API (or the local one ADMIT_API_URL names: see API_URL in demo/config.mjs) as a
// signed-in user. A refused request throws with the API's own answer,
// so a seed step that fails says which call and why.
import { API_URL, DEMO, DEV } from '../config.mjs';

export class ApiError extends Error {
  constructor(method, path, status, body) {
    super(`${method} ${path} → ${status}: ${typeof body === 'string' ? body : JSON.stringify(body)}`);
    this.status = status;
    this.body = body;
  }
}

export function api(accessToken) {
  async function call(method, path, body) {
    const res = await fetch(`${API_URL}${path}`, {
      method,
      headers: {
        ...(accessToken ? { Authorization: `Bearer ${accessToken}` } : {}),
        ...(body !== undefined ? { 'Content-Type': 'application/json' } : {}),
      },
      body: body !== undefined ? JSON.stringify(body) : undefined,
    });
    const text = await res.text();
    let parsed = text;
    try {
      parsed = text ? JSON.parse(text) : null;
    } catch {
      // not JSON: keep the text
    }
    if (!res.ok) throw new ApiError(method, path, res.status, parsed);
    return parsed;
  }
  return {
    get: (path) => call('GET', path),
    post: (path, body = {}) => call('POST', path, body),
    patch: (path, body = {}) => call('PATCH', path, body),
    put: (path, body = {}) => call('PUT', path, body),
    delete: (path) => call('DELETE', path),
  };
}

/** The public organisation lookup the sign-in pages use; null when no organisation has the subdomain */
export async function organisationBySubdomain(subdomain) {
  try {
    return await api().get(`/organisations/metadata?name=${encodeURIComponent(subdomain)}`);
  } catch (err) {
    if (err instanceof ApiError && err.status === 404) return null;
    throw err;
  }
}

/**
 * With ADMIT_API_URL set, refuses a local API that doesn't find the demo council under the id
 * dev's API gives it: that API isn't reading dev's database, so nothing it shows or saves would
 * be the demo council's.
 */
export async function checkApiReadsDev() {
  if (API_URL === DEV.apiUrl) return;
  const idFrom = async (base) => {
    const res = await fetch(`${base}/organisations/metadata?name=${encodeURIComponent(DEMO.subdomain)}`);
    if (!res.ok) throw new ApiError('GET', `${base}/organisations/metadata`, res.status, await res.text());
    return (await res.json()).id;
  };
  const [local, dev] = await Promise.all([idFrom(API_URL), idFrom(DEV.apiUrl)]);
  if (local !== dev) {
    throw new Error(`${API_URL} gives the demo council the id ${local}, dev gives ${dev}: run it with dev's admit-service.env`);
  }
}
