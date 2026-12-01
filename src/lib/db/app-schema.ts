import { sql } from 'drizzle-orm';
import { index, integer, sqliteTable, text, uniqueIndex } from 'drizzle-orm/sqlite-core';

import { user } from './auth-schema';

export const subscription = sqliteTable(
  'subscription',
  {
    id: text('id').primaryKey(),
    userId: text('user_id')
      .notNull()
      .references(() => user.id, { onDelete: 'cascade' }),
    product: text('product', { enum: ['pass', 'remote'] }).notNull(),
    billing: text('billing', { enum: ['monthly', 'yearly', 'lifetime'] }).notNull(),
    status: text('status', { enum: ['active', 'canceled'] }).notNull(),
    startedAt: integer('started_at', { mode: 'timestamp_ms' }).notNull(),
    renewsAt: integer('renews_at', { mode: 'timestamp_ms' }),
    receipt: text('receipt').notNull(),
  },
  (t) => [
    uniqueIndex('subscription_one_active_per_user')
      .on(t.userId)
      .where(sql`status = 'active'`),
  ],
);

/** A home server linked to a Varro account. id is the Jellyfin server Id. */
export const server = sqliteTable('server', {
  id: text('id').primaryKey(),
  userId: text('user_id')
    .notNull()
    .references(() => user.id, { onDelete: 'cascade' }),
  name: text('name').notNull(),
  linkedAt: integer('linked_at', { mode: 'timestamp_ms' }).notNull(),
});

export const pin = sqliteTable(
  'pin',
  {
    id: text('id').primaryKey(),
    code: text('code').notNull(),
    serverId: text('server_id').notNull(),
    serverName: text('server_name').notNull(),
    expiresAt: integer('expires_at', { mode: 'timestamp_ms' }).notNull(),
    claimedBy: text('claimed_by').references(() => user.id, { onDelete: 'cascade' }),
    claimedAt: integer('claimed_at', { mode: 'timestamp_ms' }),
  },
  (t) => [index('pin_code_idx').on(t.code)],
);
