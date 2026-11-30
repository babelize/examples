# React Native + database content (localized)

A small Expo app ("Northwind", a coffee shop with a social feed) and its Node API. It's the test bed for [`@babelize/sdk/server`](https://docs.babelize.co/sdk/content): translating content that lives in a database, at runtime, without extra tables.

This is the **localized** copy of [react-native-content](../react-native-content). Two parts:

- **UI text in the app** (buttons, titles, alerts): `npx babelize translate --to fr,es,de,ja,hi`, which set up react-i18next and wrote `app/src/locales/*.json`. The app follows the device language.
- **Database content** (products, categories, announcements, feed promos): `@babelize/sdk/server` in the API, at runtime. Translations are cached in `api/translations.db`; the app database keeps one language and gets no new tables. User posts, names and bios are never translated.

The app sends its UI language as `Accept-Language` (`app/src/api.ts`), so database content always matches the UI.

## What's in it

| Where | What | Translate? |
|---|---|---|
| `app/` | Expo app: Feed, Shop, Updates, Settings tabs. UI text is hardcoded. | Yes, at build time (`@babelize/metro`) |
| `api/` | Express + SQLite (`node:sqlite`). Products, categories, announcements | Yes, at runtime (`@babelize/sdk/server`) |
| `api/` | Feed promos: label ("Sponsored"), text, call to action | Yes |
| `api/` | Feed posts, names, handles, bios (written by users, in several languages) | **No**, shown as written |

Test cases built into the data:

- Ambiguous short text: "Light roast", "Orange blossom cold brew", "Dark roast"
- A brand name that must stay as written: "Northwind"
- A multi-paragraph description (`Orange blossom cold brew`)
- User posts in Spanish and Japanese, which must not be touched
- **Edit product** in the app saves to the database, to test what happens when content changes

## Run it

Requires Node 22.13+ (for `node:sqlite`) and Xcode with an iOS simulator.

```bash
# API
cd api
npm install
cp .env.example .env   # set one key: your own LLM, or BABELIZE_API_KEY
npm run seed           # creates api/data.db
npm run backfill -- --dry-run   # what translating existing content costs
npm run backfill       # translate it (re-run to resume after rate limits)
npm start              # http://localhost:4000

# App, in another terminal
cd app
npm install
npx expo start --ios
```

The API logs each request with the language asked for and the one served (`Accept-Language: fr → fr`). Editing a product in the app re-translates it in the background (`warmInBackground`). Change the simulator's language in Settings › General › Language & Region.

On a real phone, set `EXPO_PUBLIC_API_URL` to your computer's LAN address (e.g. `http://192.168.1.4:4000`).

## API

| Method | Path | Returns |
|---|---|---|
| GET | `/categories` | categories |
| GET | `/products?category=coffee` | products, optionally by category |
| GET | `/products/:id` | one product |
| POST | `/products` | creates a product |
| PUT | `/products/:id` | updates a product |
| GET | `/feed` | posts and promos, newest first |
| GET | `/announcements` | announcements, newest first |
