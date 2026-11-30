import { Platform } from 'react-native';
import i18n from './i18n';

// The simulator reaches your machine at localhost; the Android emulator at 10.0.2.2.
// On a real phone, set EXPO_PUBLIC_API_URL to your computer's LAN address.
export const API_URL =
  process.env.EXPO_PUBLIC_API_URL ?? (Platform.OS === 'android' ? 'http://10.0.2.2:4000' : 'http://localhost:4000');

export interface Category {
  id: string;
  name: string;
  description: string;
}

export interface Product {
  id: string;
  categoryId: string;
  name: string;
  description: string;
  badge: string | null;
  price: number;
  emoji: string;
  updatedAt: string;
}

export interface FeedItem {
  id: string;
  kind: 'post' | 'promo';
  author: { name: string; handle: string; avatar: string; bio: string | null };
  text: string;
  label: string | null;
  cta: string | null;
  likes: number;
  createdAt: string;
}

export interface Announcement {
  id: string;
  tag: string;
  title: string;
  body: string;
  createdAt: string;
}

/** How a response was served: its language and how long translating and loading took. */
export interface LoadTiming {
  locale: string;
  translateMs: number;
  totalMs: number;
}

const timings = new WeakMap<object, LoadTiming>();

/** The timing of a response returned by `api.*` (for the speed badge). */
export function timingOf(data: unknown): LoadTiming | undefined {
  return data && typeof data === 'object' ? timings.get(data) : undefined;
}

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const started = Date.now();
  const res = await fetch(`${API_URL}${path}`, {
    ...init,
    // The API translates database content into the language the UI is shown in.
    headers: { 'Content-Type': 'application/json', 'Accept-Language': i18n.language, ...init?.headers },
  });
  if (!res.ok) throw new Error(`${res.status} ${await res.text()}`);
  const data = (await res.json()) as T;
  const translateMs = Number(res.headers.get('x-translate-ms'));
  if (data && typeof data === 'object' && !Number.isNaN(translateMs)) {
    timings.set(data as object, { locale: res.headers.get('x-content-locale') ?? i18n.language, translateMs, totalMs: Date.now() - started });
  }
  return data;
}

export const api = {
  categories: () => request<Category[]>('/categories'),
  products: (category?: string) => request<Product[]>(category ? `/products?category=${category}` : '/products'),
  updateProduct: (id: string, patch: Partial<Pick<Product, 'name' | 'description' | 'badge'>>) =>
    request<Product>(`/products/${id}`, { method: 'PUT', body: JSON.stringify(patch) }),
  feed: () => request<FeedItem[]>('/feed'),
  announcements: () => request<Announcement[]>('/announcements'),
  /** Demo only: forget every cached translation. */
  clearTranslations: () => request<{ cleared: number }>('/dev/clear-translations', { method: 'POST' }),
};
