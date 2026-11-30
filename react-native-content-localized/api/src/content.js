import { createContentTranslator, providers } from '@babelize/sdk/server';
import { sqliteCache } from './cache.js';

/**
 * The provider comes from api/.env: your own LLM key, or Babelize credits.
 * The first key found wins.
 */
function pickProvider() {
  const env = process.env;
  if (env.OPENAI_API_KEY) return providers.openai({ apiKey: env.OPENAI_API_KEY, model: env.LLM_MODEL });
  if (env.ANTHROPIC_API_KEY) return providers.anthropic({ apiKey: env.ANTHROPIC_API_KEY, model: env.LLM_MODEL });
  if (env.GEMINI_API_KEY) return providers.gemini({ apiKey: env.GEMINI_API_KEY, model: env.LLM_MODEL });
  if (env.GROQ_API_KEY) return providers.groq({ apiKey: env.GROQ_API_KEY, model: env.LLM_MODEL });
  if (env.OPENROUTER_API_KEY) return providers.openrouter({ apiKey: env.OPENROUTER_API_KEY, model: env.LLM_MODEL });
  if (env.BABELIZE_API_KEY) return providers.babelize({ apiKey: env.BABELIZE_API_KEY });
  throw new Error('No translation key. Copy .env.example to .env and set one key.');
}

// it, pt-BR and ko aren't backfilled: switching to them shows live translation speed.
export const LOCALES = ['fr', 'es', 'de', 'ja', 'hi', 'it', 'pt-BR', 'ko'];

export const cache = sqliteCache();

export const content = createContentTranslator({
  provider: pickProvider(),
  sourceLocale: 'en',
  locales: LOCALES,
  context: 'Northwind, a coffee roaster app: shop products, categories, announcements and promos in a social feed',
  doNotTranslate: ['Northwind'],
  // Kept in api/translations.db, so translations survive restarts and `npm run backfill`
  // warms the same cache the server reads. With several servers, use redisCache(client).
  cache,
});

/** Which fields to translate, and what each one is (helps with short text like "Light roast"). */
export const FIELDS = {
  category: { name: 'shop category name', description: 'shop category description' },
  product: { name: 'coffee product name', description: 'product description', badge: 'short product badge' },
  announcement: { tag: 'one-word announcement tag', title: 'announcement title', body: 'announcement text' },
  // Promos are written by the app team. Posts are written by users and never translated.
  promo: { label: 'short feed label', text: 'promotional post', cta: 'button label' },
};
