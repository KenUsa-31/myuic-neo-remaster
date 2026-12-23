<template>
  <loading-container :is-loading="isLoading">
    <box title="Account balance">
      <skeleton custom-class="h-9 w-48 rounded-xl bg-zinc-200">
        <p class="text-3xl font-bold text-zinc-900 dark:text-white">{{ accountBalance }}</p>
      </skeleton>
      <p class="mt-1 text-sm text-zinc-500 dark:text-primary-200">Remaining balance on your monthly dues</p>

      <skeleton custom-class="mt-3 h-3.5 w-32 rounded-lg bg-zinc-200">
        <p v-if="!isLoading && lastUpdated" class="mt-3 text-xs font-medium text-zinc-500 dark:text-primary-200">
          Last payment {{ lastUpdated }}
        </p>
      </skeleton>
    </box>
  </loading-container>
</template>

<script lang="ts" setup>
import { inject } from 'vue';
import { useFinancialRecordQuery } from '../../stores/financialStore';
import { currentSemesterIdKey } from '../../stores/studentStore';
import Box from '../ui/Box.vue';
import LoadingContainer from '../ui/LoadingContainer.vue';
import Skeleton from '../ui/Skeleton.vue';

const currentSemesterId = inject(currentSemesterIdKey);
const { accountBalance, lastUpdated, isLoading } = useFinancialRecordQuery(currentSemesterId!);
</script>
