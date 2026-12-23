<template>
  <div
    :class="[
      {
        'p-5': !noPadding,
        'transition-colors hover:border-primary-300 hover:bg-zinc-50 dark:hover:border-primary-600 dark:hover:bg-primary-700': isHoverable
      },
      bg
    ]"
    class="surface-card">
    <span v-if="title" class="mb-3 block" :class="titleClass">{{ title }}</span>
    <slot :isLoading="existingLoadState || isLoading"></slot>
  </div>
</template>

<script lang="ts" setup>
import { useLoadState } from '../../utils';

const existingLoadState = useLoadState();

defineProps({
  isHoverable: {
    type: Boolean
  },
  title: {
    type: String,
  },
  isLoading: {
    type: Boolean,
    default: false
  },
  noPadding: {
    type: Boolean,
    default: false
  },
  titleClass: {
    type: String,
    default: 'text-[0.6875rem] font-bold uppercase tracking-[0.12em] text-zinc-400 dark:text-primary-300'
  },
  bg: {
    type: String,
    default: 'bg-white dark:bg-primary-800'
  }
});
</script>
