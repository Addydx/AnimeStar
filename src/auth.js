import { SvelteKitAuth } from '@auth/sveltekit';
import Google from '@auth/sveltekit/providers/google';
import { eq } from 'drizzle-orm';
import { db } from '$lib/server/db';
import { users } from '$lib/server/db/schema';

export const { handle, signIn, signOut } = SvelteKitAuth({
	providers: [Google],
	trustHost: true,
	pages: {
		signIn: '/signin'
	},
	callbacks: {
		async jwt({ token, profile }) {
			if (profile?.sub) {
				const values = {
					id: profile.sub,
					email: profile.email,
					name: profile.name,
					image: profile.picture
				};
				db.insert(users)
					.values(values)
					.onConflictDoUpdate({
						target: users.id,
						set: { email: values.email, name: values.name, image: values.image }
					})
					.run();
				token.sub = profile.sub;
			}
			return token;
		},
		async session({ session, token }) {
			if (session.user && token.sub) {
				const dbUser = db.select().from(users).where(eq(users.id, token.sub)).get();
				session.user.id = token.sub;
				session.user.name = dbUser?.name ?? session.user.name;
			}
			return session;
		}
	}
});
