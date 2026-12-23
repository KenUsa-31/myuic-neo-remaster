<template>
  <div
    :role="type === 'error' || type === 'warning' ? 'alert' : 'status'"
    :class="{
      'border-danger-200 bg-danger-50/95 text-danger-800 dark:border-danger-700 dark:bg-danger-900/95 dark:text-danger-100': type == 'error',
      'border-success-200 bg-success-50/95 text-success-800 dark:border-success-700 dark:bg-success-900/95 dark:text-success-100': type == 'success',
      'border-warning-200 bg-warning-50/95 text-warning-800 dark:border-warning-700 dark:bg-warning-900/95 dark:text-warning-100': type == 'warning',
      'border-info-200 bg-info-50/95 text-info-800 dark:border-info-700 dark:bg-info-900/95 dark:text-info-100': type == 'info'
    }"
    class="flex items-start gap-3 rounded-2xl border px-4 py-3 text-sm shadow-lg backdrop-blur">
    <slot>
      <span
        class="mt-0.5 flex h-6 w-6 flex-shrink-0 items-center justify-center rounded-full"
        :class="{
          'bg-danger-100 text-danger-600 dark:bg-danger-800 dark:text-danger-200': type === 'error',
          'bg-success-100 text-success-600 dark:bg-success-800 dark:text-success-200': type === 'success',
          'bg-warning-100 text-warning-600 dark:bg-warning-800 dark:text-warning-200': type === 'warning',
          'bg-info-100 text-info-600 dark:bg-info-800 dark:text-info-200': type === 'info'
        }">
        <component :is="icon" aria-hidden="true" class="h-4 w-4" />
      </span>

      <div class="min-w-0 flex-1">
        <p class="font-medium leading-snug">{{ text }}</p>
        <div v-if="actions" class="mt-2 flex flex-wrap gap-1">
          <button
            v-for="action in actions"
            :key="action.label"
            type="button"
            @click="action.onClick"
            class="min-h-[2rem] rounded-lg px-2.5 py-1 text-xs font-semibold transition-colors hover:bg-black/5 dark:hover:bg-white/10">
            {{ action.label }}
          </button>
        </div>
      </div>
    </slot>
  </div>
</template>

<script lang="ts" setup>
import { PropType, computed } from 'vue';
import IconAlert from '~icons/ion/alert-circle-outline';
import IconDanger from '~icons/ion/warning-outline';
import IconSuccess from '~icons/ion/checkmark-circle-outline';
import IconInfo from '~icons/ion/information-circle-outline';

const props = defineProps({
  type: {
    type: String,
    default: 'info',
    validator: (v: string) => ['error', 'success', 'warning', 'info'].includes(v)
  },
  text: {
    type: String
  },
  actions: {
    type: Array as PropType<{
      onClick: () => void,
      label: string
    }[]>,
  }
});

const icon = computed(() => {
  switch (props.type) {
  case "error":
    return IconAlert;
  case "success":
    return IconSuccess;
  case "warning":
    return IconDanger;
  case "info":
    return IconInfo;
  }
});
</script>
