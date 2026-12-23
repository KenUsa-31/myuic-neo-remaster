<template>
  <button
    type="button"
    :aria-label="`Color theme: ${currentLabel}. Switch theme`"
    :title="`Color theme: ${currentLabel}`"
    @click="toggleDarkMode"
    class="inline-flex h-10 w-10 items-center justify-center rounded-xl text-primary-500 transition-colors hover:bg-primary-50 hover:text-primary-600 dark:text-primary-200 dark:hover:bg-primary-800 dark:hover:text-white">
    <component
      :is="darkModeState === '1' ? IconSun : darkModeState === '2' ? IconSunMoon : IconMoon"
      aria-hidden="true"
      class="h-5 w-5" />
  </button>
</template>

<script lang="ts" setup>
import { computed } from 'vue';
import { useDarkMode } from '../../composables/ui';
import IconSun from '~icons/ion/sunny-outline';
import IconMoon from '~icons/ion/moon-outline';
import IconSunMoon from '~icons/mdi/theme-light-dark';

const { toggleDarkMode, darkModeState } = useDarkMode();
const currentLabel = computed(() => (
  darkModeState.value === '1' ? 'Dark' : darkModeState.value === '2' ? 'System' : 'Light'
));
</script>
