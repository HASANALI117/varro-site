import { migrate } from 'drizzle-orm/libsql/migrator';

import { db } from '@/lib/db/client';

await migrate(db, { migrationsFolder: 'drizzle' });
