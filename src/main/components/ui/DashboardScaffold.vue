<template>
  <div class="sticky inset-x-0 top-0 z-20">
    <div
      v-if="title ? true : $route.meta.useHeader ?? true"
      style="padding-top: var(--safe-area-inset-top);"
      class="border-b border-zinc-200/80 bg-white/90 px-4 shadow-sm backdrop-blur-xl dark:border-primary-700 dark:bg-primary-900/90 md:px-6">
      <div class="flex items-center justify-between gap-3 py-3.5 md:py-4">
        <div class="min-w-0">
          <h1
            :class="[subtitle ? 'text-lg md:text-2xl' : 'text-xl md:text-2xl']"
            class="truncate font-bold tracking-tight text-zinc-900 dark:text-white">
            {{ pageTitle ?? 'Unknown page name' }}
          </h1>
          <p v-if="subtitle" class="hidden truncate text-sm text-zinc-500 dark:text-primary-200 md:block">{{ subtitle }}</p>
        </div>

        <div class="flex shrink-0 items-center gap-2">
          <Menu v-if="overflowActions.length > 0" as="div" class="relative">
            <menu-button
              :as="Button"
              aria-label="More page actions"
              :icon="IconMore"
              class="more-button" />

            <transition
              enter-active-class="transition duration-100 ease-out"
              enter-from-class="transform scale-95 opacity-0"
              enter-to-class="transform scale-100 opacity-100"
              leave-active-class="transition duration-75 ease-out"
              leave-from-class="transform scale-100 opacity-100"
              leave-to-class="transform scale-95 opacity-0">
              <menu-items
                class="dashboard-scaffold-actions-dropdown absolute right-0 z-20 mt-2 max-h-64 min-w-56 overflow-auto rounded-2xl border border-zinc-200 bg-white py-1.5 text-sm shadow-xl focus:outline-none dark:border-primary-600 dark:bg-primary-800">
                <menu-item v-for="(action, ai) in overflowActions" :key="`overflow_action_${ai}`" as="template">
                  <component :is="action" />
                </menu-item>
              </menu-items>
            </transition>
          </Menu>

          <component
            :is="primaryAction"
            v-if="primaryAction"
            class="primary-action" />
        </div>
      </div>

      <nav v-if="childRouteLinks.length > 0" aria-label="Section navigation" :class="childMenuClass" class="overflow-x-auto pb-3 scrollbar-none">
        <ul class="flex gap-2">
          <li v-for="entry in childRouteLinks" :key="'child_' + entry.title" class="inline-flex flex-shrink-0">
            <router-link
              :to="entry.to"
              v-slot="{ isExactActive, href, navigate }"
              custom>
              <a
                :href="href"
                @click="navigate"
                :aria-current="isExactActive ? 'page' : undefined"
                class="rounded-full border px-3.5 py-1.5 text-sm font-medium transition-colors"
                :class="[isExactActive
                  ? 'border-primary-200 bg-primary-50 text-primary-700 dark:border-primary-600 dark:bg-primary-700 dark:text-white'
                  : 'border-transparent bg-white text-zinc-600 hover:border-zinc-200 hover:bg-white hover:text-zinc-900 dark:bg-primary-800 dark:text-primary-100 dark:hover:border-primary-600 dark:hover:text-white']">
                  {{ entry.title }}
              </a>
            </router-link>
          </li>
        </ul>
      </nav>

      <div v-if="hasSemesterId" class="pb-3 lg:hidden">
        <semester-selector compact />
      </div>
    </div>
  </div>

  <main :class="containerClass">
    <slot></slot>
  </main>
</template>

<script lang="ts" setup>
import { Menu, MenuButton, MenuItems, MenuItem } from '@headlessui/vue';
import IconMore from '~icons/ion/more';
import Button from './Button.vue';
import SemesterSelector from './SemesterSelector.vue';

import { useTitle } from '@vueuse/core';
import { computed, watch, useSlots, onBeforeUnmount, inject } from 'vue';
import { useRoute } from 'vue-router';
import { currentSemesterIdKey, useAdditionalInfoQuery, useStudentQuery } from '../../stores/studentStore.js';
import { useProfileMutation, useProfiles } from '../../composables/auth.js';
import appEvents from '../../event';
import { useNav } from '../../composables/nav';

defineEmits(['reload']);

const { title, subtitle } = defineProps({
  title: {
    type: String
  },
  subtitle: {
    type: String
  },
  containerClass: {
    type: String
  },
  childMenuClass: {
    type: String
  }
});

const route = useRoute();
const slots = useSlots();
const actionsSlot = computed(() => slots.actions?.() ?? []);
const primaryAction = computed(() => {
  const actions = actionsSlot.value;
  if (actions.length === 0) return undefined;
  return actions.find(action => action.props?.theme === 'primary') ?? actions[0];
});
const overflowActions = computed(() => {
  const actions = actionsSlot.value;
  if (actions.length <= 1) return [];
  return actions.filter(action => action !== primaryAction.value);
});
const { infoQuery: { data: additionalInfo } } = useAdditionalInfoQuery();
const injectedSemesterId = inject(currentSemesterIdKey, undefined);
const { currentSemester, hasSemesterId } = useAdditionalInfoQuery(injectedSemesterId);

const { currentEntry, currentRoute } = useNav();
const childRouteLinks = computed(() => {
  if (route.matched.length < 3) return [];
  return currentEntry.value?.children ?? [];
});

const pageTitle = computed(() => {
  if (title) return title;
  if (route.matched.length < 3 || !currentRoute.value) return route.meta.pageTitle;
  return currentRoute.value.meta.pageTitle;
});

const unwatchTitle = watch(() => route.fullPath, () => {
  useTitle(`${pageTitle.value} | MyUIC Neo`);
}, {
  immediate: true
});

// Inject details to student
const { mutate: saveProfileSync } = useProfileMutation();
const { data: profiles } = useProfiles();
const { query: { data: student }, avatarUrl } = useStudentQuery();
const unwatchProfile = watch(student, (student) => {
  if (appEvents.onReceiveStudentInfo) {
    if (student && additionalInfo.value) {
      appEvents.onReceiveStudentInfo({ student: student!, additionalInfo: additionalInfo.value });
    }
  }

  if (student && profiles.value) {
    const existingProfile = profiles.value.find(p => p.id === student.number);
    if (existingProfile) {
      saveProfileSync({
        ...existingProfile,
        avatarUrl: avatarUrl.value,
        name: `${student.lastName}, ${student.firstName}`
      });
    }

    unwatchProfile();
  }
});

onBeforeUnmount(() => {
  unwatchProfile();
  unwatchTitle();
});
</script>

<style lang="postcss" scoped>
.dashboard-scaffold-actions-dropdown :deep(.button) {
  @apply min-h-0 w-full justify-start rounded-none border-0 bg-transparent px-4 py-2.5 text-left font-medium text-zinc-700 shadow-none hover:bg-zinc-100 dark:text-white dark:hover:bg-primary-700;
}

.dashboard-scaffold-actions-dropdown :deep(.button.with-icon > svg) {
  @apply text-primary-500 dark:text-primary-200;
}
</style>
