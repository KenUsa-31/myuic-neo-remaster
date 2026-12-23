<template>
  <span
    :class="[`badge-${theme}`, `badge-${size}`]"
    class="badge">
    <slot>{{ label }}</slot>
  </span>
</template>

<script setup lang="ts">
import { PropType } from 'vue';

defineProps({
  theme: {
    type: String as PropType<'neutral' | 'primary' | 'success' | 'warning' | 'danger' | 'info'>,
    default: 'neutral'
  },
  size: {
    type: String as PropType<'sm' | 'md'>,
    default: 'md'
  },
  label: {
    type: String
  }
});
</script>

<style lang="postcss" scoped>
.badge {
  @apply inline-flex items-center gap-1 whitespace-nowrap rounded-full border font-semibold leading-none;
}

.badge-sm {
  @apply px-2 py-1 text-[0.6875rem];
}

.badge-md {
  @apply px-2.5 py-1 text-xs;
}

.badge-neutral {
  @apply border-zinc-200 bg-zinc-100 text-zinc-600 dark:border-primary-600 dark:bg-primary-700 dark:text-primary-100;
}

.badge-primary {
  @apply border-primary-200 bg-primary-50 text-primary-700 dark:border-primary-600 dark:bg-primary-700 dark:text-primary-100;
}

.badge-success {
  @apply border-success-200 bg-success-50 text-success-700 dark:border-success-700 dark:bg-success-900 dark:text-success-200;
}

.badge-warning {
  @apply border-warning-200 bg-warning-50 text-warning-700 dark:border-warning-700 dark:bg-warning-900 dark:text-warning-200;
}

.badge-danger {
  @apply border-danger-200 bg-danger-50 text-danger-700 dark:border-danger-700 dark:bg-danger-900 dark:text-danger-200;
}

.badge-info {
  @apply border-info-200 bg-info-50 text-info-700 dark:border-info-700 dark:bg-info-900 dark:text-info-200;
}
</style>
