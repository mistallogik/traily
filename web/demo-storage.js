const storageKey = 'traily-demo-sqlite-v1';

function encode(bytes) {
  let binary = '';
  for (const byte of bytes) binary += String.fromCharCode(byte);
  return btoa(binary);
}

export function createDemoApi({ Database, schema, api, storage, locks }) {
  let pending = Promise.resolve();

  async function execute(request) {
    const saved = storage.getItem(storageKey);
    const sqlite = new Database(saved ? Uint8Array.from(atob(saved), c => c.charCodeAt(0)) : undefined);
    try {
      sqlite.run('PRAGMA foreign_keys = ON;');
      if (!saved) sqlite.run(schema);
      const db = {
        prepare: sql => ({
          bind(...args) {
            const rows = () => {
              const statement = sqlite.prepare(sql, args);
              try {
                const result = [];
                while (statement.step()) result.push(statement.getAsObject());
                return result;
              } finally {
                statement.free();
              }
            };
            return {
              first: async () => rows()[0] ?? null,
              all: async () => ({ results: rows() }),
              run: () => sqlite.run(sql, args)
            };
          }
        }),
        async batch(statements) {
          sqlite.run('BEGIN');
          try {
            for (const statement of statements) statement.run();
            sqlite.run('COMMIT');
          } catch (error) {
            sqlite.run('ROLLBACK');
            throw error;
          }
        }
      };
      const headers = new Headers(request.headers);
      headers.set('Origin', new URL(request.url).origin);
      const changesBefore = sqlite.exec('SELECT total_changes()')[0].values[0][0];
      const response = await api(new Request(request, { headers }), { DB: db, LOCAL_USER: 'browser-demo' });
      const changesAfter = sqlite.exec('SELECT total_changes()')[0].values[0][0];
      if (response.ok && (!saved || changesAfter !== changesBefore)) storage.setItem(storageKey, encode(sqlite.export()));
      return response;
    } finally {
      sqlite.close();
    }
  }

  return request => {
    const run = () => execute(request).catch(() => Response.json({
      error: 'Traily could not read or save demo data. Check that browser storage is available for this site.'
    }, { status: 503 }));
    if (locks) return locks.request(storageKey, run);
    const next = pending.then(run);
    pending = next.catch(() => {});
    return next;
  };
}

export async function openBrowserDemo() {
  const [{ api }, { default: schema }, { Database }] = await Promise.all([
    import('./demo-model.js'),
    import('./demo-schema.js'),
    globalThis.initSqlJs({ locateFile: file => '/' + file })
  ]);
  return createDemoApi({ Database, schema, api, storage: localStorage, locks: navigator.locks });
}
