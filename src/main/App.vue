<template>
  <dialog-manager />

  <notification-group>
    <div
      class="pointer-events-none fixed inset-x-0 top-0 z-[100] mx-auto flex w-full max-w-6xl flex-col items-center px-3 md:items-end md:px-6"
      style="top: calc(var(--safe-area-inset-top) + 0.75rem);">
      <notification
        v-slot="{ notifications, close }"
        enter="translate ease transition-all"
        enter-from="-translate-y-6 opacity-0"
        enter-to="translate-y-0 opacity-100"
        leave="transition ease-in"
        leave-from="opacity-100"
        leave-to="opacity-0"
        move="transition duration-500"
        move-delay="delay-100">
        <notification-container
          v-for="notification in notifications"
          class="pointer-events-auto my-1.5 w-full max-w-sm origin-center"
          :key="notification.id"
          :type="notification.type"
          :text="notification.text"
          :actions="[
            ...(notification.data?.actions ?? []),
            { label: 'Close', onClick: () => close(notification.id) }
          ]" />
      </notification>
    </div>
  </notification-group>
  <main>
    <div v-if="!isGloballyEnabled" class="flex min-h-dvh items-center justify-center px-4 py-10">
      <div class="surface-card flex w-full max-w-sm flex-col items-center px-6 py-8 text-center">
        <div class="flex h-16 w-16 items-center justify-center rounded-2xl bg-primary-50 dark:bg-primary-850">
          <icon-logo class="h-10 w-10 text-primary-500 dark:text-primary-200" aria-hidden="true" />
        </div>

        <template v-if="isLoading">
          <h1 class="mt-5 text-xl font-bold tracking-tight text-zinc-900 dark:text-white">Connecting to UIC servers</h1>
          <loader class="mx-auto mt-5 h-10 w-10" />
          <p class="mt-4 text-sm text-zinc-500 dark:text-primary-200">
            Please be patient as the servers might be busy at the moment.
          </p>
        </template>

        <template v-else>
          <h1 class="mt-5 text-xl font-bold tracking-tight text-zinc-900 dark:text-white">Unable to connect</h1>
          <p class="mt-3 text-sm text-danger-600 dark:text-danger-300" v-html="healthErrorMessage"></p>
        </template>
      </div>
    </div>

    <router-view v-else />
  </main>
</template>

<script setup lang="ts">
import { subscribeAuth } from './composables/auth';
import { useTitle } from '@vueuse/core';
import { useDarkMode } from './composables/ui';
import { computed, onBeforeUnmount, onMounted, watch } from 'vue';
import useReloadPrompt from './composables/sw';
import NotificationContainer from './components/ui/NotificationContainer.vue';
import { useRouter } from 'vue-router';
import { useModalManager } from './composables/modal';
import DialogManager from './components/ui/DialogManager.vue';
import appEvents from './event';
import Button from './components/ui/Button.vue';
import Loader from './components/ui/Loader.vue';
import IconLogo from '~icons/custom/logo';
import { useQuery } from '@tanstack/vue-query';
import { client, isGloballyEnabled } from './client';

const router = useRouter();
const { subscribeDarkMode } = useDarkMode();
const unsubscribeDarkMode = subscribeDarkMode();
const unsubscribeAuth = subscribeAuth();
const { modalCount, closeLastModal, subscribeModalChange } = useModalManager();
const unsubscribeModalChange = subscribeModalChange();

useReloadPrompt();
useTitle('MyUIC Neo');

const destroyPopNavigation = appEvents.onNavigationPop?.({
  modalCount,
  closeModal: closeLastModal,
  goBack: router.back
});

const { data, isLoading, status, error: healthError } = useQuery(['health'], async () => {
  const status = await client.checkHealth();
  if (!status.isAlive) {
    if (status.status >= 500 || status.status == 404) {
      throw new Error('Something is wrong when talking to UIC servers. Please try again later. Visit <a href="https://facebook.com/uicph">UIC Facebook Page</a> for more details.');
    } else if (status.status >= 400) {
      throw new Error('Might be a problem on our side. Please report this issue and try again later.');
    }

    throw new Error('Unknown error. Please report this issue and try again later.');
  }

  return status;
}, {
  enabled: true
});

const healthErrorMessage = computed(() => {
  if (!healthError.value || !(healthError.value instanceof Error)) {
    return 'Unknown error. Please report this issue and try again later.';
  }

  return healthError.value.message;
});

const unsubscribeHealthWatch = watch(status, (newStatus, _) => {
  if (newStatus === 'success') {
    isGloballyEnabled.value = data.value?.isAlive ?? false;
  } else if (newStatus === 'error') {
    isGloballyEnabled.value = false;
  }
});

onBeforeUnmount(() => {
  unsubscribeModalChange();
  unsubscribeDarkMode();
  unsubscribeAuth();
  unsubscribeHealthWatch();
  if (destroyPopNavigation)
    destroyPopNavigation();
});
</script>
