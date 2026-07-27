import { sqliteTable, text, integer, uniqueIndex } from 'drizzle-orm/sqlite-core';
import { sql } from 'drizzle-orm';

export const users = sqliteTable('users', {
	// Google's `sub` claim: stable per-account identifier.
	id: text('id').primaryKey(),
	email: text('email').notNull().unique(),
	name: text('name'),
	image: text('image'),
	createdAt: integer('created_at', { mode: 'timestamp' })
		.notNull()
		.default(sql`(unixepoch())`)
});

export const userAnimeList = sqliteTable(
	'user_anime_list',
	{
		id: integer('id').primaryKey({ autoIncrement: true }),
		userId: text('user_id')
			.notNull()
			.references(() => users.id, { onDelete: 'cascade' }),
		// Jikan/MyAnimeList anime ID, not a local foreign key (anime data isn't stored locally).
		animeId: integer('anime_id').notNull(),
		status: text('status').notNull().default('plan_to_watch'),
		addedAt: integer('added_at', { mode: 'timestamp' })
			.notNull()
			.default(sql`(unixepoch())`)
	},
	(table) => [uniqueIndex('user_anime_unique').on(table.userId, table.animeId)]
);
