<template>
  <div class="space-y-4">
    <section class="surface-card overflow-hidden">
      <div class="border-b border-zinc-200/80 p-4 dark:border-primary-700 md:p-5">
        <h2 class="text-base font-bold tracking-tight text-zinc-900 dark:text-white">Notification preferences</h2>
        <p class="mt-1 text-sm text-zinc-500 dark:text-primary-200">
          Manage reminders and local notifications on this device.
        </p>
      </div>

      <div class="divide-y divide-zinc-200/80 dark:divide-primary-700">
        <div class="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between md:px-5">
          <div class="min-w-0">
            <div class="flex flex-wrap items-center gap-2">
              <h3 class="text-sm font-semibold text-zinc-900 dark:text-white">Test notification</h3>
              <badge theme="neutral" size="sm">Debug</badge>
            </div>
            <p class="mt-0.5 text-sm text-zinc-500 dark:text-primary-200">
              Checks whether local notifications are working on this device.
            </p>
          </div>
          <Button @click="testNotify" theme="light" class="flex-shrink-0" text="Send test" />
        </div>

        <div class="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between md:px-5">
          <div class="min-w-0">
            <h3 class="text-sm font-semibold text-zinc-900 dark:text-white">Clear notifications</h3>
            <p class="mt-0.5 text-sm text-zinc-500 dark:text-primary-200">
              Removes all pending local notifications scheduled on this device.
            </p>
          </div>
          <Button @click="resetNotifs(...(data?.notifications ?? []))" theme="light" class="flex-shrink-0" text="Clear all" />
        </div>

        <div class="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between md:px-5">
          <div class="min-w-0">
            <h3 class="text-sm font-semibold text-zinc-900 dark:text-white">Schedule reminders</h3>
            <p class="mt-0.5 text-sm text-zinc-500 dark:text-primary-200">
              Get recurring class reminders on this device, even while offline.
            </p>
          </div>
          <Button @click="activateNotifications" theme="light" class="flex-shrink-0" text="Activate" />
        </div>

        <div class="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between md:px-5">
          <div class="min-w-0">
            <div class="flex flex-wrap items-center gap-2">
              <h3 class="text-sm font-semibold text-zinc-900 dark:text-white">Weekly balance reminder</h3>
              <badge v-if="isPaymentReminderActive" theme="success" size="sm">Active</badge>
            </div>
            <p class="mt-0.5 text-sm text-zinc-500 dark:text-primary-200">
              A local reminder every Monday at 9:00 AM to check your current balance.
            </p>
          </div>
          <Button
            @click="togglePaymentReminder"
            :theme="isPaymentReminderActive ? 'light' : 'primary'"
            class="flex-shrink-0"
            :text="isPaymentReminderActive ? 'Disable' : 'Enable'" />
        </div>

        <div class="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between md:px-5">
          <div class="min-w-0">
            <h3 class="text-sm font-semibold text-zinc-900 dark:text-white">Scheduled notifications</h3>
            <p class="mt-0.5 text-sm text-zinc-500 dark:text-primary-200">
              Review and cancel notifications currently pending on this device.
            </p>
          </div>
          <Button @click="isPendingNotificationsOpen = true" theme="light" class="flex-shrink-0" text="View pending" />
        </div>
      </div>
    </section>
  </div>

  <modal-window
    v-model:open="isPendingNotificationsOpen"
    title="Pending notifications"
    content-class="px-5 pb-5">
    <empty-state
      v-if="!data || data.notifications.length === 0"
      :icon="IconUnknown"
      class="py-10"
      title="No pending notifications"
      description="Scheduled local notifications will appear here." />

    <div v-else class="flex flex-col divide-y divide-zinc-200/80 dark:divide-primary-600">
      <div v-for="notif in data.notifications" :key="notif.id" class="flex items-start justify-between gap-3 py-3.5">
        <div class="min-w-0">
          <h3 class="text-sm font-semibold text-zinc-900 dark:text-white">{{ notif.title }}</h3>
          <p class="mt-0.5 break-words text-xs text-zinc-500 dark:text-primary-200">
            {{ notif.id }} · {{ JSON.stringify(notif.schedule) }}
          </p>
        </div>
        <Button @click="resetNotifs(notif)" theme="light" class="!min-h-[2rem] flex-shrink-0 !px-3 !text-xs" text="Cancel" />
      </div>
    </div>
  </modal-window>
</template>

<script lang="ts" setup>
import { notify } from 'notiwind';
import { LocalNotifications, Weekday } from '@capacitor/local-notifications';
import { useSchedulesQuery } from '../../../main/stores/scheduleStore';
import { currentSemesterIdKey } from '../../../main/stores/studentStore';
import { computed, inject, ref } from 'vue';
import Button from '../../../main/components/ui/Button.vue';
import Badge from '../../../main/components/ui/Badge.vue';
import ModalWindow from '../../../main/components/ui/ModalWindow.vue';
import { useQuery } from '@tanstack/vue-query';
import EmptyState from '../../../main/components/ui/EmptyState.vue';
import IconUnknown from '~icons/ion/help-circle-outline';

const isPendingNotificationsOpen = ref(false);
const currentSemesterId = inject(currentSemesterIdKey)!;
const { activateNotifications: activateScheduleNotifications } = useSchedulesQuery(currentSemesterId);
const testNotify = async () => {
  try {
    notify({ type: 'info', text: 'Creating test notification...' }, 5 * 1000);
    const { display: status } = await LocalNotifications.checkPermissions();
    notify({ type: 'info', text: 'Notif status: ' + status }, 5 * 1000);

    if (status === 'denied') return;
    if (status === 'prompt' || status === 'prompt-with-rationale') {
      const { display: promptStatus } = await LocalNotifications.requestPermissions();
      if (promptStatus === 'denied') {
        return;
      }
    }

    await LocalNotifications.schedule({
      notifications: [
        {
          title: 'Incoming: Subject Name',
          body: 'CC111 | 8:00AM - 11:00AM',
          id: new Date().getTime()
        }
      ]
    });
  } catch (e) {
    notify({
      type: 'error',
      text: e instanceof Error ? e.message : (<any>e).toString()
    }, 5000);
  }
}

const { data, refetch } = useQuery(['local_notifications'], () => {
  return LocalNotifications.getPending();
});
const paymentReminderId = 890001;
const isPaymentReminderActive = computed(() =>
  data.value?.notifications.some(notification => notification.id === paymentReminderId) ?? false
);

const togglePaymentReminder = async () => {
  try {
    if (isPaymentReminderActive.value) {
      await LocalNotifications.cancel({ notifications: [{ id: paymentReminderId }] });
      notify({ type: 'success', text: 'Weekly balance reminder disabled.' }, 3000);
      await refetch();
      return;
    }

    let { display } = await LocalNotifications.checkPermissions();
    if (display !== 'granted') {
      ({ display } = await LocalNotifications.requestPermissions());
    }
    if (display !== 'granted') {
      notify({ type: 'warning', text: 'Allow notifications in device settings to enable reminders.' }, 4000);
      return;
    }

    await LocalNotifications.schedule({
      notifications: [{
        id: paymentReminderId,
        title: 'Check your MyUIC balance',
        body: 'Open MyUIC Neo to review your current tuition and fee balance.',
        schedule: {
          every: 'week',
          on: { day: Weekday.Monday, hour: 9, minute: 0 },
          allowWhileIdle: true
        }
      }]
    });
    notify({ type: 'success', text: 'Weekly balance reminder enabled for Mondays at 9:00 AM.' }, 4000);
    await refetch();
  } catch (error) {
    notify({
      type: 'error',
      text: error instanceof Error ? error.message : String(error)
    }, 5000);
  }
};

const resetNotifs = async (...notifications: any[]) => {
  try {
    notify({ type: 'info', text: 'Clearing notifications...' }, 2000);
    if (notifications.length === 0) return;
    await LocalNotifications.cancel({ notifications });
    notify({ type: 'success', text: `${notifications.length} have been cleared.` }, 2000);
    refetch();
  } catch (e) {
    notify({
      type: 'error',
      text: e instanceof Error ? e.message : (<any>e).toString()
    }, 5000);
  }
}

const activateNotifications = async () => {
  try {
    const activated = await activateScheduleNotifications();
    notify({
      type: activated ? 'success' : 'warning',
      text: activated
        ? 'Class notifications have been updated.'
        : 'Allow notifications and make sure a class schedule is available.'
    }, 4000);
    await refetch();
  } catch (error) {
    notify({
      type: 'error',
      text: error instanceof Error ? error.message : String(error)
    }, 5000);
  }
}
</script>
