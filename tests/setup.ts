import path from 'node:path';

import { migrate } from 'drizzle-orm/libsql/migrator';

import { db } from '@/lib/db/client';

await migrate(db, { migrationsFolder: path.join(import.meta.dirname, '..', 'drizzle') });
