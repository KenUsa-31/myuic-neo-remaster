<template>
  <div>
    <form @submit.prevent="(e) => updatePassword(e as SubmitEvent)">
      <div class="mb-5 flex items-start gap-3">
        <span class="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-xl bg-primary-50 text-primary-500 dark:bg-primary-850 dark:text-primary-200">
          <icon-lock aria-hidden="true" class="h-5 w-5" />
        </span>
        <div>
          <h2 class="text-base font-bold tracking-tight text-zinc-900 dark:text-white">Change Password</h2>
          <p class="mt-0.5 text-sm text-zinc-500 dark:text-primary-200">Set a new password for your currently logged-in MyUIC account.</p>
        </div>
      </div>

      <div class="grid max-w-xl gap-4">
        <div class="form-control">
          <label for="new_password">New Password</label>
          <input type="password" name="new_password" id="new_password" autocomplete="new-password" required>
        </div>
        <div class="form-control">
          <label for="confirm_new_password">Confirm New Password</label>
          <input type="password" name="confirm_new_password" id="confirm_new_password" autocomplete="new-password" required>
        </div>
        <div class="flex justify-end pt-1">
          <Button theme="primary" type="submit" text="Change Password" />
        </div>
      </div>
    </form>
  </div>
</template>

<script lang="ts" setup>
import IconLock from '~icons/ion/lock-closed-outline';
import { useChangePasswordMutation } from '../../stores/studentStore';
import { useRouter } from 'vue-router';
import Button from '../../components/ui/Button.vue';

const { mutateAsync: changePassword } = useChangePasswordMutation();
const router = useRouter();

const updatePassword = async (e: SubmitEvent) => {
  if (!e.target || !(e.target instanceof HTMLFormElement)) return;
  const fd = new FormData(e.target);
  const newPassword = fd.get('new_password')?.toString()!;
  const confirmNewPassword = fd.get('confirm_new_password')?.toString()!;
  await changePassword({ newPassword, confirmNewPassword });
  e.target.reset();
  router.go(0);
}
</script>
