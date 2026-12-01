import { createClient } from '@libsql/client';
import { drizzle } from 'drizzle-orm/libsql';

import * as schema from './schema';

/** A local SQLite file in development; a hosted libSQL (Turso) URL later, with no code change. */
export const createDb = (url: string) => drizzle(createClient({ url }), { schema });
export type Db = ReturnType<typeof createDb>;

export const db = createDb(process.env.DATABASE_URL ?? 'file:local.db');
