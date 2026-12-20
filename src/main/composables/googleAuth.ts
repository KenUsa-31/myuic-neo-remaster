import { createClient, type User } from '@supabase/supabase-js';
import { Capacitor } from '@capacitor/core';
import { Preferences } from '@capacitor/preferences';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL as string | undefined;
const publishableKey = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY as string | undefined;

export const googleSsoConfigured = Boolean(supabaseUrl && publishableKey);
export const googleSsoRequired = googleSsoConfigured && import.meta.env.VITE_REQUIRE_GOOGLE_SSO === 'true';

export const supabase = googleSsoConfigured
  ? createClient(supabaseUrl!, publishableKey!, {
      auth: {
        flowType: 'pkce',
        autoRefreshToken: true,
        persistSession: true,
        detectSessionInUrl: true
      }
    })
  : null;

const linkedStudentPrefix = 'google-linked-student/';
export const nativeGoogleRedirectTo = 'xyz.nedpals.myuic://auth/callback';

export async function getGoogleUser(): Promise<User | null> {
  if (!supabase) return null;
  const { data, error } = await supabase.auth.getSession();
  if (error) throw error;
  return data.session?.user ?? null;
}

export async function signInWithGoogle() {
  if (!supabase) throw new Error('Google sign-in is not configured.');
  const redirectTo = Capacitor.isNativePlatform() ? nativeGoogleRedirectTo : window.location.origin;
  const { data, error } = await supabase.auth.signInWithOAuth({
    provider: 'google',
    options: { redirectTo, skipBrowserRedirect: true }
  });
  if (error) throw error;
  if (!data.url) throw new Error('Supabase did not return a Google sign-in URL.');

  if (Capacitor.isNativePlatform()) {
    const { Browser } = await import('@capacitor/browser');
    await Browser.open({ url: data.url });
  } else {
    window.location.assign(data.url);
  }
}

export async function signOutGoogle() {
  if (!supabase) return;
  const { error } = await supabase.auth.signOut();
  if (error) throw error;
}

export async function getLinkedStudentId(userId: string) {
  const { value } = await Preferences.get({ key: linkedStudentPrefix + userId });
  return value;
}

export async function linkGoogleUserToStudent(userId: string, studentId: string) {
  await Preferences.set({
    key: linkedStudentPrefix + userId,
    value: studentId
  });
}
