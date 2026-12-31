/** Google sign-in with Supabase: the same account as in the app and the chat. */
import { createClient } from '@supabase/supabase-js';

const { url, key } = window.AUTH_CONFIG;
export const supabase = createClient(url, key, { auth: { flowType: 'pkce' } });
const RETURN_HASH = 'epitaka_return_hash';

export const providers = ['google'];
export function onUser(fn) {
  let last;
  supabase.auth.onAuthStateChange((_event, session) => {
    const u = session?.user;
    // Also fires for every refreshed token: only a change of person counts.
    if (last === (u?.id ?? null)) return;
    last = u?.id ?? null;
    const hash = sessionStorage.getItem(RETURN_HASH);
    if (u && hash) {
      sessionStorage.removeItem(RETURN_HASH);
      if (!window.location.hash) window.location.hash = hash;
    }
    // Supabase holds a lock during this callback; its own calls must wait.
    setTimeout(() => fn(u ? {
      id: u.id, name: u.user_metadata?.full_name || u.user_metadata?.name || '',
      email: u.email || '', photo: u.user_metadata?.avatar_url || '',
    } : null));
  });
}
export const token = async () => (await supabase.auth.getSession()).data.session?.access_token ?? null;
export async function signIn() {
  const { origin, pathname, search, hash } = window.location;
  if (hash) sessionStorage.setItem(RETURN_HASH, hash);
  const { error } = await supabase.auth.signInWithOAuth({
    provider: 'google', options: { redirectTo: origin + pathname + search },
  });
  if (error) throw error;
  return new Promise(() => {}); // the page is on its way to Google
}
export const leave = () => supabase.auth.signOut({ scope: 'local' });
