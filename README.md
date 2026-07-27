# sv

Everything you need to build a Svelte project, powered by [`sv`](https://github.com/sveltejs/cli).

## Creating a project

If you're seeing this, you've probably already done this step. Congrats!

```sh
# create a new project in the current directory
npx sv create

# create a new project in my-app
npx sv create my-app
```

## Developing

Once you've created a project and installed dependencies with `npm install` (or `pnpm install` or `yarn`), start a development server:

```sh
npm run dev

# or start the server and open the app in a new browser tab
npm run dev -- --open
```

## Building

To create a production version of your app:

```sh
npm run build
```

You can preview the production build with `npm run preview`.

> To deploy your app, you may need to install an [adapter](https://svelte.dev/docs/kit/adapters) for your target environment.

## Google OAuth consent screen (manual setup)

While the Google Cloud OAuth client is in **Testing** mode, only accounts explicitly added as test users can complete login — everyone else gets blocked by Google before reaching this app. This is manual, in Google Cloud Console:

- **APIs & Services → OAuth consent screen → Audience → Test users → Add users**, and add each Google account that needs to log in during development.
- To open login to any Google account, switch the consent screen from **Testing** to **In production** (**APIs & Services → OAuth consent screen → Publishing status → Publish app**). For scopes beyond the basic ones used here (`openid`, `profile`, `email`), Google may require app verification before allowing production traffic — not needed for this app's current scopes.
- Either way, **APIs & Services → Credentials → OAuth client** must have the exact `redirect_uri` your deployment uses under **Authorized redirect URIs** (e.g. `http://localhost:5173/auth/callback/google` for local dev), or login fails with `redirect_uri_mismatch`.
