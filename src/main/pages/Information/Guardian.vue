<template>
  <div>
    <div class="mb-5 flex items-start gap-3">
      <span class="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-xl bg-primary-50 text-primary-500 dark:bg-primary-850 dark:text-primary-200">
        <icon-shield aria-hidden="true" class="h-5 w-5" />
      </span>
      <div>
        <h2 class="text-base font-bold tracking-tight text-zinc-900 dark:text-white">Guardian Information</h2>
        <p class="mt-0.5 text-sm text-zinc-500 dark:text-primary-200">Contact details for your guardian.</p>
      </div>
    </div>

    <div class="grid gap-4 sm:grid-cols-2">
      <div class="form-control">
        <label for="guardian_full_name">Guardian's Name</label>
        <input type="text" name="guardian_full_name" id="guardian_full_name" v-model="student.guardianInformation.name" />
      </div>
      <div class="form-control">
        <label for="guardian_contact_no">Guardian's Contact Number</label>
        <input type="text" name="guardian_contact_no" id="guardian_contact_no" v-model="student.guardianInformation.contactNumber" />
      </div>
      <div class="form-control sm:col-span-2">
        <label for="guardian_full_address">Guardian's Full Address</label>
        <input type="text" name="guardian_full_address" id="guardian_full_address" v-model="student.guardianInformation.address.address" />
      </div>
    </div>
  </div>
</template>

<script lang="ts" setup>
import IconShield from '~icons/ion/shield-checkmark-outline';
import { inject } from 'vue';
import { studentInjectionKey } from '../../keys';
const student = inject(studentInjectionKey)!;
</script>
