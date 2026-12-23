<template>
  <dashboard-scaffold title="Test Page" container-class="page-container pb-28 pt-4 md:pb-10">
    <div class="surface-card p-5 md:p-6">
      <h2 class="text-base font-bold text-zinc-900 dark:text-white">Notification test</h2>
      <p class="mt-1 text-sm text-zinc-500 dark:text-primary-200">Send a sample local notification to verify permissions and display.</p>
      <Button theme="primary" class="mt-4" @click="testNotify">Test Notification</Button>
    </div>
  </dashboard-scaffold>
</template>

<script lang="ts" setup>
import { notify } from 'notiwind';
import Button from '../../../main/components/ui/Button.vue';
import DashboardScaffold from '../../../main/components/ui/DashboardScaffold.vue';
import { LocalNotifications } from '@capacitor/local-notifications';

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
</script>
