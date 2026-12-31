/**
 * auth.js
 * The signed-in reader. Two sign-in services stand behind the same few
 * functions: Supabase (shared with the app and the chat) when the server says
 * so in window.AUTH_CONFIG, otherwise Firebase. The profile (name, picture) is
 * the site's own and comes from /api/auth/sync.
 *
 * Nothing here may throw while loading: without a sign-in service the site
 * simply runs signed-out.
 */
const baseUrl = (window.BOOK_CONFIG || window.PAGE_CONFIG || {}).baseUrl || '';

let provider = null;
let _user = null;    // { id, name, email, photo }
let _profile = null; // { uid, display_name, email, photo_url }
const listeners = new Set();
const emit = () => listeners.forEach(fn => fn(_user, _profile));

export const auth = {
  get user() { return _user; },
  get profile() { return _profile; },
  get loggedIn() { return !!_user; },
  get providers() { return provider?.providers || ['google']; },
  onChange(fn) {
    listeners.add(fn);
    fn(_user, _profile);
    return () => listeners.delete(fn);
  },
};

/** Resolves once it is known whether somebody is signed in. */
export const authReady = (async () => {
  try {
    provider = window.AUTH_CONFIG?.community
      ? await import('./supabase-provider.js') : await import('./firebase-provider.js');
    await new Promise(resolve => {
      provider.onUser(async user => {
        _user = user;
        _profile = user ? await sync(user) : null;
        emit();
        resolve();
      });
    });
  } catch (err) {
    console.warn('[auth] sign-in unavailable:', err?.message || err);
  }
})();

async function sync(user) {
  try {
    const res = await authFetch(`${baseUrl}/api/auth/sync`, { method: 'POST' });
    if (res.ok) return await res.json();
  } catch (err) {
    console.warn('[auth] sync failed', err);
  }
  return { uid: user.id, display_name: user.name, email: user.email, photo_url: user.photo };
}

export const getIdToken = async () => (_user && provider ? provider.token() : null);

/** fetch() that says who is asking. */
export async function authFetch(url, options = {}) {
  const token = await getIdToken();
  return fetch(url, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(options.headers || {}),
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
  });
}

export async function signIn(name = 'google') {
  if (!provider) throw new Error('Sign-in is not available right now.');
  return provider.signIn(name);
}

export const signOutUser = async () => provider?.leave();

export async function updateProfile({ display_name, photo_url }) {
  const res = await authFetch(`${baseUrl}/api/auth/profile`, {
    method: 'PATCH', body: JSON.stringify({ display_name, photo_url }),
  });
  if (!res.ok) throw new Error(await res.text());
  _profile = await res.json();
  emit();
  return _profile;
}
