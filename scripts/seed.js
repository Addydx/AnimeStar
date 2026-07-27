import Database from 'better-sqlite3';
import { drizzle } from 'drizzle-orm/better-sqlite3';
import { eq, and } from 'drizzle-orm';
import { users, userAnimeList } from '../src/lib/server/db/schema.js';
import myAnimeIds from '../src/lib/data/my_animes.json' with { type: 'json' };

// Optional demo data, not a source of truth. Seeds a fixed demo user so
// `mis-animes` has something to show before any real Google login exists.
const DATABASE_URL = process.env.DATABASE_URL ?? 'local.db';
const SEED_USER_ID = 'seed-user';
const SEED_USER_EMAIL = 'seed@example.local';

const sqlite = new Database(DATABASE_URL);
const db = drizzle(sqlite, { schema: { users, userAnimeList } });

db.insert(users)
	.values({ id: SEED_USER_ID, email: SEED_USER_EMAIL, name: 'Seed User' })
	.onConflictDoNothing()
	.run();

for (const animeId of myAnimeIds) {
	const existing = db
		.select()
		.from(userAnimeList)
		.where(and(eq(userAnimeList.userId, SEED_USER_ID), eq(userAnimeList.animeId, animeId)))
		.get();
	if (!existing) {
		db.insert(userAnimeList).values({ userId: SEED_USER_ID, animeId }).run();
	}
}

console.log(`Seeded ${myAnimeIds.length} anime id(s) for demo user ${SEED_USER_EMAIL}`);
sqlite.close();
