<template>
  <main class="relative flex min-h-screen flex-col overflow-hidden px-4 pb-6 sm:px-8" style="padding-top: var(--safe-area-inset-top);">
    <div class="pointer-events-none absolute inset-x-0 top-0 -z-10 h-[28rem] bg-gradient-to-b from-primary-100/80 via-primary-50 to-zinc-50 dark:from-primary-800 dark:via-primary-900 dark:to-primary-900"></div>
    <div class="pointer-events-none absolute -left-28 top-24 -z-10 h-72 w-72 rounded-full bg-primary-200/40 blur-3xl dark:bg-primary-700/30"></div>
    <div class="pointer-events-none absolute -right-24 top-48 -z-10 h-80 w-80 rounded-full bg-info-100/40 blur-3xl dark:bg-primary-600/20"></div>

    <div
      v-if="isProcessing || isProfilesLoading || showLoginSuccess"
      class="fixed inset-0 z-50 flex items-center justify-center bg-white/75 px-5 backdrop-blur-sm dark:bg-primary-900/75"
      role="status"
      aria-live="polite">
      <div class="surface-card flex w-full max-w-xs flex-col items-center rounded-2xl px-6 py-7 text-center shadow-xl">
        <template v-if="showLoginSuccess">
          <span class="success-check flex h-12 w-12 items-center justify-center rounded-full bg-emerald-500 text-white shadow-lg shadow-emerald-500/20">
            <icon-success aria-hidden="true" class="h-7 w-7" />
          </span>
          <p class="mt-4 text-lg font-bold text-zinc-900 dark:text-white">Login successful</p>
          <p class="mt-1 text-sm text-zinc-500 dark:text-primary-200">Welcome back. Your dashboard is opening.</p>
        </template>
        <template v-else>
          <loader class="h-12 w-12" />
          <p class="mt-4 font-semibold text-zinc-900 dark:text-white">
            {{ isProfilesLoading && !isProcessing ? 'Getting your saved profiles ready' : 'Signing you in' }}
          </p>
          <p class="mt-1 text-sm text-zinc-500 dark:text-primary-200">
            {{ isProfilesLoading && !isProcessing ? 'This will only take a moment.' : 'Please wait while we load your student portal.' }}
          </p>
        </template>
      </div>
    </div>

    <div class="mx-auto flex w-full max-w-7xl justify-end pt-2">
      <dark-mode-toggle />
    </div>

    <div class="mx-auto flex w-full max-w-md flex-1 flex-col justify-center py-8">
      <div class="mb-6 flex flex-col items-center text-center">
        <div class="mb-3 flex h-16 w-16 items-center justify-center rounded-2xl border border-primary-100 bg-white shadow-sm dark:border-primary-700 dark:bg-primary-800">
          <icon-logo class="h-11 w-11 text-primary-500 dark:text-primary-200" aria-hidden="true" />
        </div>
        <h1 class="text-2xl font-bold tracking-tight text-zinc-900 dark:text-white sm:text-3xl">MyUIC <span class="font-medium text-primary-500 dark:text-primary-200">Neo</span></h1>
        <p class="mt-1 text-sm text-zinc-500 dark:text-primary-200">Your student portal, made simpler.</p>
      </div>

      <section class="surface-card !rounded-3xl p-5 !shadow-xl !shadow-primary-900/5 dark:!shadow-none sm:p-6">
        <template v-if="isGoogleGate">
          <h2 class="text-xl font-bold text-zinc-900 dark:text-white">Continue with Google</h2>
          <p class="mt-1 text-sm text-zinc-500 dark:text-primary-200">
            Sign in with Google to link your MyUIC account on this device.
          </p>

          <button
            type="button"
            :disabled="isGoogleProcessing"
            @click="signInWithGoogleAccount"
            class="mt-5 flex min-h-[3rem] w-full items-center justify-center gap-3 rounded-xl border border-zinc-300 bg-white px-4 py-2.5 font-semibold text-zinc-800 transition-colors hover:bg-zinc-50 disabled:opacity-60 dark:border-primary-600 dark:bg-primary-800 dark:text-white dark:hover:bg-primary-700">
            <span class="flex h-6 w-6 items-center justify-center rounded-full border border-zinc-200 text-sm font-bold text-primary-500 dark:border-primary-600">G</span>
            {{ isGoogleProcessing ? 'Connecting to Google…' : 'Sign in with Google' }}
          </button>

          <p class="mt-4 rounded-xl bg-zinc-50 p-3 text-xs text-zinc-500 dark:bg-primary-900 dark:text-primary-200">
            Your MyUIC student ID and password are still needed once to link this device. Your password is not saved by Google linking.
          </p>
        </template>

        <template v-else>
          <div v-if="googleUser" class="mb-5 rounded-xl border border-zinc-200 bg-zinc-50 p-3 dark:border-primary-600 dark:bg-primary-900">
            <p class="text-sm text-zinc-600 dark:text-primary-100">
              Signed in as <b class="break-all">{{ googleUser.email }}</b>
            </p>
            <p class="mt-1 text-xs text-zinc-500 dark:text-primary-200">
              <template v-if="linkedStudentId">Linked to MyUIC ID {{ linkedStudentId }}.</template>
              <template v-else>Link your MyUIC account below. Your password is not saved.</template>
            </p>
            <button
              type="button"
              @click="signOutGoogleAccount"
              class="mt-2 rounded text-xs font-semibold text-primary-600 hover:underline dark:text-primary-200">
              Use another Google account
            </button>
          </div>

          <template v-if="!showForm && profiles && profiles.length !== 0">
            <h2 class="text-xl font-bold text-zinc-900 dark:text-white">Welcome back</h2>
            <p class="mt-1 text-sm text-zinc-500 dark:text-primary-200">Choose a saved account to sign in faster.</p>

            <div class="mt-4 flex flex-col gap-2">
              <div
                v-for="profile in profiles"
                :key="'profile_' + profile.id"
                class="flex items-center overflow-hidden rounded-xl border border-zinc-200 bg-white transition-colors hover:border-primary-300 dark:border-primary-600 dark:bg-primary-800 dark:hover:border-primary-500">
                <button
                  type="button"
                  @click="fillLoginForm(profile.hasBiometrics, profile.id)"
                  class="flex min-w-0 flex-1 items-center gap-3 p-3 text-left">
                  <div class="h-12 w-12 flex-shrink-0 overflow-hidden rounded-full">
                    <avatar :src="profile.avatarUrl" :alt="`${profile.name} avatar`" />
                  </div>
                  <div class="min-w-0 flex-1">
                    <span class="block truncate font-bold text-zinc-900 dark:text-white">{{ profile.name }}</span>
                    <span class="block truncate text-sm text-zinc-500 dark:text-primary-200">{{ profile.id }}</span>
                    <badge v-if="profile.hasBiometrics" theme="primary" size="sm" class="mt-1">Biometrics enabled</badge>
                  </div>
                  <icon-right aria-hidden="true" class="h-5 w-5 flex-shrink-0 text-zinc-400" />
                </button>
                <button
                  type="button"
                  :aria-label="`Delete saved profile ${profile.id}`"
                  v-tooltip="'Delete profile'"
                  class="flex min-h-[3rem] items-center self-stretch px-4 text-danger-500 transition-colors hover:bg-danger-50 dark:hover:bg-danger-900"
                  @click="deleteProfile(profile.id, profile.hasBiometrics)">
                  <icon-trash aria-hidden="true" />
                </button>
              </div>
            </div>

            <button
              type="button"
              @click="showAnotherAccountForm"
              class="mt-4 flex min-h-[2.75rem] w-full items-center justify-between rounded-xl border border-zinc-200 px-4 py-2.5 text-sm font-semibold text-zinc-700 transition-colors hover:bg-zinc-50 dark:border-primary-600 dark:text-primary-100 dark:hover:bg-primary-700">
              <span>Sign in with another account</span>
              <icon-right aria-hidden="true" class="h-4 w-4 text-primary-400" />
            </button>

            <template v-if="googleSsoConfigured && !googleUser">
              <div class="my-4 flex items-center gap-3">
                <span class="h-px flex-1 bg-zinc-200 dark:bg-primary-700"></span>
                <span class="text-xs text-zinc-400 dark:text-primary-300">or</span>
                <span class="h-px flex-1 bg-zinc-200 dark:bg-primary-700"></span>
              </div>
              <button
                type="button"
                :disabled="isGoogleProcessing"
                @click="signInWithGoogleAccount"
                class="flex min-h-[2.75rem] w-full items-center justify-center gap-2 rounded-xl border border-zinc-300 bg-white px-4 py-2.5 text-sm font-semibold text-zinc-800 transition-colors hover:bg-zinc-50 disabled:opacity-60 dark:border-primary-600 dark:bg-primary-800 dark:text-white dark:hover:bg-primary-700">
                <span class="flex h-5 w-5 items-center justify-center rounded-full border border-zinc-200 text-xs font-bold text-primary-500 dark:border-primary-600">G</span>
                Continue with Google
              </button>
            </template>
          </template>

          <template v-else>
            <h2 class="text-xl font-bold text-zinc-900 dark:text-white">Sign in to MyUIC</h2>
            <p class="mt-1 text-sm text-zinc-500 dark:text-primary-200">Enter your student ID and MyUIC password.</p>

            <template v-if="googleSsoConfigured && !googleUser">
              <button
                type="button"
                :disabled="isGoogleProcessing"
                @click="signInWithGoogleAccount"
                class="mt-4 flex min-h-[2.75rem] w-full items-center justify-center gap-2 rounded-xl border border-zinc-300 bg-white px-4 py-2.5 text-sm font-semibold text-zinc-800 transition-colors hover:bg-zinc-50 disabled:opacity-60 dark:border-primary-600 dark:bg-primary-800 dark:text-white dark:hover:bg-primary-700">
                <span class="flex h-5 w-5 items-center justify-center rounded-full border border-zinc-200 text-xs font-bold text-primary-500 dark:border-primary-600">G</span>
                {{ isGoogleProcessing ? 'Connecting to Google…' : 'Continue with Google' }}
              </button>
              <div class="my-5 flex items-center gap-3">
                <span class="h-px flex-1 bg-zinc-200 dark:bg-primary-700"></span>
                <span class="text-xs text-zinc-400 dark:text-primary-300">or use your MyUIC login</span>
                <span class="h-px flex-1 bg-zinc-200 dark:bg-primary-700"></span>
              </div>
            </template>

            <form @submit.prevent="(e) => loginFromForm(e as SubmitEvent)" :ref="el => loginForm = el" class="mt-4 flex flex-col">
              <div class="flex flex-col gap-1.5">
                <label for="student_id" class="text-sm font-medium text-zinc-700 dark:text-primary-100">Student ID</label>
                <input
                  type="text"
                  name="student_id"
                  id="student_id"
                  inputmode="numeric"
                  autocomplete="username"
                  placeholder="e.g. 20000000xxx"
                  pattern="[0-9]{6,13}" required />
              </div>

              <div class="mt-3 flex flex-col gap-1.5">
                <label for="password" class="text-sm font-medium text-zinc-700 dark:text-primary-100">Password</label>
                <div class="relative">
                  <input
                    :type="isPasswordVisible ? 'text' : 'password'"
                    name="password"
                    id="password"
                    autocomplete="current-password"
                    placeholder="Enter your password"
                    class="!pr-16"
                    required />
                  <button
                    type="button"
                    @click="isPasswordVisible = !isPasswordVisible"
                    :aria-label="isPasswordVisible ? 'Hide password' : 'Show password'"
                    :aria-pressed="isPasswordVisible"
                    class="absolute inset-y-1 right-1 rounded-lg px-2 text-xs font-semibold text-primary-600 hover:bg-primary-50 dark:text-primary-200 dark:hover:bg-primary-700">
                    {{ isPasswordVisible ? 'Hide' : 'Show' }}
                  </button>
                </div>
              </div>

              <Button type="submit" theme="primary" size="medium" :ref="el => loginButton = el as any" class="mt-5 w-full" text="Sign in" />

              <Button type="button" theme="light" size="medium" v-if="supportsBiometrics" @click="loginFromBiometrics" class="mt-2 w-full" with-icon>
                <icon-biometrics aria-hidden="true" class="text-primary-500" />
                <span>Sign in with biometrics</span>
              </Button>

              <button
                v-if="profiles && profiles.length !== 0"
                type="button"
                @click="showForm = false; isPasswordVisible = false"
                class="mt-4 rounded-lg py-2 text-center text-sm font-semibold text-primary-600 hover:underline dark:text-primary-200">
                Choose a saved profile instead
              </button>
            </form>
          </template>
        </template>
      </section>

      <footer class="mt-6 text-center text-xs text-zinc-500 dark:text-primary-300">
        <p>Original project by <a class="text-primary-500 hover:underline dark:text-primary-200" href="https://twitter.com/npned">Ned Palacios</a></p>
        <p class="mt-1">Remastered by <a class="text-primary-500 hover:underline dark:text-primary-200" href="https://github.com/KenUsa-31">Ken Usa</a></p>
      </footer>
    </div>
  </main>
</template>

<script lang="ts" setup>
import Button from '../components/ui/Button.vue';
import IconLogo from '~icons/custom/logo';
import IconRight from '~icons/ion/chevron-right';
import IconTrash from '~icons/ion/trash';
import IconBiometrics from '~icons/ion/finger-print';
import IconSuccess from '~icons/ion/checkmark';
import Loader from '../components/ui/Loader.vue';
import { useLoginMutation, useProfiles, useProfileMutation, removeProfile } from '../composables/auth';
import DarkModeToggle from '../components/ui/DarkModeToggle.vue';
import { useRouter } from 'vue-router';
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue';
import Avatar from '../components/ui/Avatar.vue';
import { showDialog } from '../composables/modal';
import appEvents from '../event';
import { notify } from 'notiwind';
import { catchAndNotifyError } from '../utils.js';
import {
  getGoogleUser,
  getLinkedStudentId,
  googleSsoConfigured,
  googleSsoRequired,
  signInWithGoogle,
  signOutGoogle,
  supabase
} from '../composables/googleAuth';
import type { User } from '@supabase/supabase-js';
import Badge from '../components/ui/Badge.vue';

const { data: profiles, isLoading: isProfilesLoading, refetch } = useProfiles();
const showForm = ref(false);
const loginButton = ref<InstanceType<typeof Button>>();
const loginForm = ref();
const router = useRouter();
const supportsBiometrics = ref(false);
const googleUser = ref<User | null>(null);
const linkedStudentId = ref<string | null>(null);
const isGoogleProcessing = ref(false);
const isPasswordVisible = ref(false);
const showLoginSuccess = ref(false);
const isGoogleGate = computed(() => googleSsoRequired && !googleUser.value);

const showAnotherAccountForm = async () => {
  showForm.value = true;
  supportsBiometrics.value = false;
  isPasswordVisible.value = false;
  await nextTick();
  if (!(loginForm.value instanceof HTMLFormElement)) return;
  const idField = loginForm.value.querySelector('input[name="student_id"]');
  const passwordField = loginForm.value.querySelector('input[name="password"]');
  if (idField instanceof HTMLInputElement) {
    idField.value = '';
    idField.readOnly = false;
  }
  if (passwordField instanceof HTMLInputElement) {
    passwordField.value = '';
  }
};

const { login, isProcessing } = useLoginMutation();
const { mutateAsync: saveProfile } = useProfileMutation();

const refreshGoogleUser = async () => {
  try {
    googleUser.value = await getGoogleUser();
    linkedStudentId.value = googleUser.value
      ? await getLinkedStudentId(googleUser.value.id)
      : null;
  } catch (error) {
    console.error('Unable to read Google sign-in state.', error);
  }
};

const refreshLinkedStudentId = async (userId: string | null) => {
  linkedStudentId.value = userId ? await getLinkedStudentId(userId) : null;
};

const signInWithGoogleAccount = async () => {
  isGoogleProcessing.value = true;
  try {
    await signInWithGoogle();
  } catch (error) {
    notify({
      type: 'error',
      text: error instanceof Error ? error.message : 'Unable to sign in with Google.'
    }, 5000);
  } finally {
    isGoogleProcessing.value = false;
  }
};

const signOutGoogleAccount = async () => {
  try {
    await signOutGoogle();
    googleUser.value = null;
    linkedStudentId.value = null;
  } catch (error) {
    notify({
      type: 'error',
      text: error instanceof Error ? error.message : 'Unable to sign out from Google.'
    }, 5000);
  }
};

let unsubscribeGoogleAuth: (() => void) | undefined;
onMounted(async () => {
  await refreshGoogleUser();
  if (supabase) {
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      googleUser.value = session?.user ?? null;
      void refreshLinkedStudentId(googleUser.value?.id ?? null);
    });
    unsubscribeGoogleAuth = () => subscription.unsubscribe();
  }
});

const deleteProfile = async (id: string, hasBiometrics: boolean) => {
  await removeProfile(id);
  await refetch();
  await appEvents.onDestroyProfile?.({ hasBiometrics });
}

const fillLoginForm = async (hasBiometrics: boolean, id: string, password?: string) => {
  showForm.value = true;
  supportsBiometrics.value = hasBiometrics;
  isPasswordVisible.value = false;

  await nextTick();
  if (!(loginForm.value instanceof HTMLFormElement) || (!loginButton.value || !(loginButton.value.$el instanceof HTMLButtonElement))) {
    return;
  }

  const studentIdField = loginForm.value.querySelector('input[name="student_id"]');
  if (studentIdField && studentIdField instanceof HTMLInputElement) {
    studentIdField.value = id;
    if (id) {
      studentIdField.readOnly = true;
    } else {
      studentIdField.readOnly = false;
    }
  }

  const passwordField = loginForm.value.querySelector('input[name="password"]');
  if (passwordField && passwordField instanceof HTMLInputElement) {
    if (password) {
      passwordField.value = password;
    } else if (hasBiometrics) {
      const credsFromBiometrics = await fetchCredsFromBiometrics();
      if (credsFromBiometrics) {
        passwordField.value = credsFromBiometrics.password;
      }
    }

    if (passwordField.value) {
      loginButton.value.$el.click();
    }
  }
}

const loginFromForm = async (e: SubmitEvent) => {
  if (!e.target || !(e.target instanceof HTMLFormElement)) return;
  if (googleSsoRequired && !googleUser.value) {
    notify({ type: 'error', text: 'Sign in with Google before linking your MyUIC account.' }, 4000);
    return;
  }
  const fd = new FormData(e.target);
  const id = fd.get('student_id')?.toString()!;
  const password = fd.get('password')?.toString()!;

  if (supportsBiometrics.value && !password) {
    await fillLoginForm(true, id);
    return;
  }

  login({ id, password }, {
    onSuccess: async () => {
      (e.target! as HTMLFormElement).reset();
      showLoginSuccess.value = true;
      await new Promise(resolve => setTimeout(resolve, 1200));
      await router.replace({ name: 'home' });
      showLoginSuccess.value = false;
      window.setTimeout(() => { void maybePromptSaveProfile(id, password); }, 0);
    },
    onError: (err) => {
      console.error(err);
    }
  });
}

const fetchCredsFromBiometrics = async () => {
  if (!supportsBiometrics.value) return;

  try {
    if (appEvents.onFetchCredentials) {
      await appEvents.onAuthenticateProfile?.({ isSave: false });
      return await appEvents.onFetchCredentials();
    }

    throw Error();
  } catch(err) {

    notify({
      type: 'error',
      //@ts-ignore
      text: `Unable to authenticate with biometrics. Reason: ${err.toString()}`
    });

    console.error(err);
    return null;
  }
}

const loginFromBiometrics = async () => {
  const creds = await fetchCredsFromBiometrics();
  if (creds) {
    fillLoginForm(false, creds.id, creds.password);
  }
}

const maybePromptSaveProfile = async (id: string, password: string) => {
  if (!profiles.value || profiles.value.findIndex(p => p.id === id) !== -1) {
    return;
  }

  const answer = await showDialog({
    title: 'Save Profile',
    content: 'Would you like to save your profile? Saving your profile helps you login faster the next time around.',
    actions: [
      {
        answer: 'yes',
        theme: 'primary',
        label: 'Yes'
      },
      {
        answer: 'no',
        theme: 'light',
        label: 'No'
      }
    ]
  });

  if (answer === 'yes') {
    let hasBiometrics = false;
    if (profiles.value.every(p => !p.hasBiometrics) && appEvents.onAuthenticateProfile) {
      try {
        await appEvents.onAuthenticateProfile({ isSave: true, id, password });
        if (appEvents.onFetchCredentials && await appEvents.onFetchCredentials()) {
          hasBiometrics = true;
        }
      } catch(e) {
        catchAndNotifyError(e);
        hasBiometrics = false;
      }
    }

    await saveProfile({
      avatarUrl: '',
      id: id,
      hasBiometrics
    });

    await refetch();
  }
}

const unsubscribe = watch(profiles, (profiles) => {
  if (profiles && profiles.length === 0) {
    showForm.value = true;
    loginForm.value?.reset();
  }
});

onBeforeUnmount(() => {
  unsubscribe();
  unsubscribeGoogleAuth?.();
});
</script>

<style lang="postcss" scoped>
input[name="student_id"],
input[name="password"] {
  @apply min-h-[2.75rem] w-full rounded-xl border border-zinc-300 bg-white px-3.5 py-2.5 text-zinc-900 outline-primary-500 placeholder:text-zinc-400 focus:border-primary-500 dark:border-primary-600 dark:bg-primary-900 dark:text-white dark:placeholder:text-primary-300;
}

input[name="student_id"]:read-only {
  @apply bg-zinc-50 text-zinc-500 dark:bg-primary-800 dark:text-primary-200;
}

.success-check {
  animation: success-pop 320ms cubic-bezier(0.2, 0.8, 0.2, 1) both;
}

@keyframes success-pop {
  from { opacity: 0; transform: scale(0.65); }
  to { opacity: 1; transform: scale(1); }
}

@media (prefers-reduced-motion: reduce) {
  .success-check { animation: none; }
}
</style>
