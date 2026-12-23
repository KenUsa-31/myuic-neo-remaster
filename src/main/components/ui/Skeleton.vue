<template>
  <div
    role="status"
    :style="{ 'animation-delay': `${delay}ms` }"
    :class="customClass"
    class="skeleton block h-4 w-full animate-pulse rounded-lg bg-zinc-200 dark:bg-primary-700"
    v-if="isLoading || __loadState"></div>
  <slot v-else></slot>
</template>

<script lang="ts" setup>
import { useLoadState } from '../../utils';

const __loadState = useLoadState();

defineProps({
  isLoading: {
    type: Boolean,
    default: false
  },
  delay: {
    type: Number,
    default: 0
  },
  customClass: {
    type: String
  }
});
</script>
