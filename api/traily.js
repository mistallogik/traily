import { createHash, timingSafeEqual } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import { api } from '../server/model.js';
import { openVercelDatabase } from '../server/libsql.js';

const page = new URL('../web/index.html', import.meta.url);
const noStore = { 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff' };
const digest = value => createHash('sha256').update(value).digest();
const unavailable = () => Response.json({ error: 'The Traily demo is not configured or is temporarily unavailable.' }, {
  status: 503,
  headers: noStore
});

export function createVercelHandler(env = process.env) {
  let database;
  return async request => {
    const password = env.TRAILY_DEMO_PASSWORD;
    if (!password || password.length < 16 || !env.TURSO_DATABASE_URL || !env.TURSO_AUTH_TOKEN) return unavailable();

    const credentials = request.headers.get('Authorization')?.match(/^Basic ([\w+/]+={0,2})$/i)?.[1];
    if (!credentials || !timingSafeEqual(digest(Buffer.from(credentials, 'base64')), digest(`traily:${password}`))) {
      return new Response('Sign in to the Traily demo.', {
        status: 401,
        headers: { ...noStore, 'WWW-Authenticate': 'Basic realm="Traily demo", charset="UTF-8"' }
      });
    }

    try {
      const url = new URL(request.url);
      const path = url.pathname.startsWith('/api/') && url.pathname !== '/api/traily'
        ? url.pathname.slice('/api/'.length)
        : url.searchParams.get('path');
      if (!path) {
        if (request.method !== 'GET' && request.method !== 'HEAD') {
          return new Response('Method not allowed', { status: 405, headers: { ...noStore, Allow: 'GET, HEAD' } });
        }
        return new Response(request.method === 'HEAD' ? null : await readFile(page, 'utf8'), {
          headers: {
            ...noStore,
            'Content-Type': 'text/html; charset=utf-8',
            'Content-Security-Policy': "default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; object-src 'none'; base-uri 'none'; form-action 'self'; frame-ancestors 'none'",
            'Referrer-Policy': 'same-origin'
          }
        });
      }

      if (!database) {
        const db = openVercelDatabase({ url: env.TURSO_DATABASE_URL, authToken: env.TURSO_AUTH_TOKEN });
        database = db.initialize().then(() => db, error => {
          db.close();
          database = undefined;
          throw error;
        });
      }
      const headers = new Headers(request.headers);
      headers.delete('oai-authenticated-user-id');
      headers.delete('Authorization');
      url.pathname = '/api/' + path;
      url.search = '';
      const apiRequest = new Request(url, new Request(request, { headers }));
      return await api(apiRequest, { DB: await database, LOCAL_USER: 'vercel-demo' });
    } catch {
      console.error('Traily Vercel handler could not serve the request.');
      return unavailable();
    }
  };
}

export default { fetch: createVercelHandler() };
