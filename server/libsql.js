import { readFile } from 'node:fs/promises';
import { createClient } from '@libsql/client';

const migrationFile = new URL('../drizzle/0000_facility.sql', import.meta.url);

export function openVercelDatabase({ url, authToken }) {
  const client = createClient({ url, authToken });
  const prepare = sql => ({
    bind(...args) {
      const statement = { sql, args };
      return {
        statement,
        first: async () => (await client.execute(statement)).rows[0] ?? null,
        all: async () => ({ results: (await client.execute(statement)).rows }),
        run: () => client.execute(statement)
      };
    }
  });
  return {
    prepare,
    batch: statements => client.batch(statements.map(({ statement }) => statement), 'write'),
    async initialize() {
      const migration = await readFile(migrationFile, 'utf8');
      const statements = migration.trim().split(/\s*--> statement-breakpoint\s*/).map(sql => {
        const create = /^(CREATE (?:TABLE|UNIQUE INDEX)) /;
        if (!create.test(sql)) throw new Error('Unexpected statement in Traily’s initial migration.');
        return sql.replace(create, '$1 IF NOT EXISTS ');
      });
      await client.batch(statements, 'write');
    },
    close: () => client.close()
  };
}
