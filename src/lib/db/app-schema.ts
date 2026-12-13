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
    billing: text('billing', { enum: ['monthly', 'yearly'] }).notNull(),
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
  /** Where the server's Varro app lives (e.g. http://host:8096/web/); Sign in with Varro returns there. */
  appUrl: text('app_url'),
});

export const pin = sqliteTable(
  'pin',
  {
    id: text('id').primaryKey(),
    code: text('code').notNull(),
    serverId: text('server_id').notNull(),
    serverName: text('server_name').notNull(),
    appUrl: text('app_url'),
    expiresAt: integer('expires_at', { mode: 'timestamp_ms' }).notNull(),
    claimedBy: text('claimed_by').references(() => user.id, { onDelete: 'cascade' }),
    claimedAt: integer('claimed_at', { mode: 'timestamp_ms' }),
  },
  (t) => [index('pin_code_idx').on(t.code)],
);

/** Someone the owner invited to sign in to their server with their own Varro account. */
export const share = sqliteTable(
  'share',
  {
    id: text('id').primaryKey(),
    serverId: text('server_id')
      .notNull()
      .references(() => server.id, { onDelete: 'cascade' }),
    userId: text('user_id')
      .notNull()
      .references(() => user.id, { onDelete: 'cascade' }),
    createdAt: integer('created_at', { mode: 'timestamp_ms' }).notNull(),
  },
  (t) => [uniqueIndex('share_server_user').on(t.serverId, t.userId)],
);

/** A one-time code from /authorize that the server's Varro plugin swaps for the account. Only its hash is kept. */
export const signInCode = sqliteTable('sign_in_code', {
  id: text('id').primaryKey(),
  codeHash: text('code_hash').notNull().unique(),
  serverId: text('server_id')
    .notNull()
    .references(() => server.id, { onDelete: 'cascade' }),
  userId: text('user_id')
    .notNull()
    .references(() => user.id, { onDelete: 'cascade' }),
  expiresAt: integer('expires_at', { mode: 'timestamp_ms' }).notNull(),
  usedAt: integer('used_at', { mode: 'timestamp_ms' }),
});
