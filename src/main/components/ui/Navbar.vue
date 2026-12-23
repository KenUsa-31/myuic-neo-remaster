<template>
  <transition
    enter-active-class="transition-opacity duration-200"
    enter-from-class="opacity-0"
    leave-active-class="transition-opacity duration-150"
    leave-to-class="opacity-0">
    <button
      v-if="isMenuOpen"
      type="button"
      aria-label="Close navigation menu"
      class="fixed inset-0 z-40 bg-zinc-950/40 backdrop-blur-sm md:hidden"
      @click="isMenuOpen = false" />
  </transition>

  <aside
    id="main-navigation"
    :class="{ 'is-open': isMenuOpen }"
    :aria-label="isMenuOpen ? 'Navigation menu' : 'Sidebar navigation'"
    class="main-navbar">
    <div class="flex h-full min-h-0 flex-col">
      <div class="flex items-center gap-2 px-3 pb-3 pt-4 lg:px-4">
        <router-link
          :to="{ name: 'about' }"
          aria-label="About MyUIC Neo"
          class="brand-link flex min-w-0 items-center gap-3 rounded-xl"
          @click="isMenuOpen = false">
          <span class="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-xl bg-primary-50 dark:bg-primary-800 lg:h-11 lg:w-11">
            <icon-logo class="h-7 w-7 text-primary-500 dark:text-primary-200" aria-hidden="true" />
          </span>
          <span class="brand-copy hidden min-w-0 flex-col lg:flex">
            <span class="truncate text-[0.95rem] font-bold tracking-tight text-zinc-900 dark:text-white">
              MyUIC <span class="font-medium text-primary-500 dark:text-primary-200">Neo</span>
            </span>
            <span class="truncate text-xs text-zinc-500 dark:text-primary-300">Student portal</span>
          </span>
        </router-link>

        <button
          type="button"
          aria-label="Close menu"
          class="ml-auto rounded-xl p-2 text-zinc-500 transition-colors hover:bg-zinc-100 hover:text-zinc-900 dark:text-primary-200 dark:hover:bg-primary-800 dark:hover:text-white md:hidden"
          @click="isMenuOpen = false">
          <icon-close class="h-5 w-5" aria-hidden="true" />
        </button>
        <dark-mode-toggle class="ml-auto hidden lg:inline-flex" />
      </div>

      <div class="px-3 pb-3 lg:px-4">
        <loading-container :is-loading="isStudentLoading" v-slot="{ isLoading }">
          <div class="account-card flex items-center gap-3 rounded-2xl border border-zinc-200/90 bg-zinc-50/80 p-3 dark:border-primary-700 dark:bg-primary-850/70">
            <avatar class="h-10 w-10 flex-shrink-0" :src="avatarUrl" :alt="`${student?.number ?? 'Student'} avatar`" />
            <div class="min-w-0 flex-1">
              <skeleton v-if="isLoading" custom-class="h-4 w-28 bg-zinc-200 dark:bg-primary-700" />
              <p v-else class="truncate text-sm font-semibold text-zinc-900 dark:text-white">
                {{ studentFirstName }}'s MyUIC
              </p>
              <skeleton v-if="isLoading" custom-class="mt-1 h-3.5 w-20 bg-zinc-200 dark:bg-primary-700" />
              <p v-else class="truncate text-xs text-zinc-500 dark:text-primary-300">{{ student?.number }}</p>
            </div>
          </div>
        </loading-container>
      </div>

      <loading-container :is-loading="isStudentLoading">
        <div class="semester-wrap px-3 pb-3 lg:px-4">
          <semester-selector @update:semesterId="isMenuOpen = false" />
        </div>
      </loading-container>

      <nav class="min-h-0 flex-1 overflow-y-auto px-3 pb-4 scrollbar-none" aria-label="All sections">
        <template :key="`links_${group.name}`" v-for="group in groupedEntries">
          <div v-if="group.name === '_meta'" class="my-3 border-t border-zinc-200 dark:border-primary-700" />

          <section class="mb-4">
            <p v-if="!group.name.startsWith('_')" class="nav-group-label">
              {{ group.name }}
            </p>

            <div class="space-y-1">
              <component
                v-for="(entry, i) in group.children"
                :is="entry.link ? 'a' : 'router-link'"
                :key="`link_${group.name}_${i}`"
                :to="entry.link ? undefined : entry.to"
                :href="entry.link ? entry.to : undefined"
                :target="entry.link ? '_blank' : undefined"
                :rel="entry.link ? 'noreferrer' : undefined"
                @click="isMenuOpen = false"
                :class="[entry.isCurrent ? 'is-active' : '', entry.class]"
                class="nav-item"
                v-tooltip.right="isRail ? entry.title : null">
                <component :is="entry.isCurrent && entry.activeIcon ? entry.activeIcon : entry.icon" aria-hidden="true" class="nav-icon" />
                <span class="nav-text">{{ entry.title }}</span>
                <span v-if="entry.subtitle" class="nav-subtitle">{{ entry.subtitle }}</span>
              </component>
            </div>
          </section>
        </template>
      </nav>

      <div class="mt-auto border-t border-zinc-200/80 p-3 dark:border-primary-700">
        <div class="flex items-center gap-2 md:hidden">
          <dark-mode-toggle class="flex-shrink-0" />
          <button type="button" class="nav-item is-logout flex-1" @click="() => logout()">
            <icon-logout-outline aria-hidden="true" class="nav-icon" />
            <span class="nav-text">Logout</span>
          </button>
        </div>

        <div class="hidden flex-col items-center gap-2 md:flex lg:hidden">
          <dark-mode-toggle />
          <button type="button" class="nav-item is-logout justify-center px-0" aria-label="Logout" v-tooltip.right="'Logout'" @click="() => logout()">
            <icon-logout-outline aria-hidden="true" class="nav-icon" />
          </button>
        </div>

        <button type="button" class="nav-item is-logout hidden w-full lg:flex" @click="() => logout()">
          <icon-logout-outline aria-hidden="true" class="nav-icon" />
          <span class="nav-text">Logout</span>
        </button>
      </div>
    </div>
  </aside>

  <nav class="mobile-nav md:hidden" aria-label="Primary navigation">
    <router-link
      v-for="entry in mobilePrimaryEntries"
      :key="`mobile_${entry.name}`"
      :to="entry.to"
      :aria-current="entry.isCurrent ? 'page' : undefined"
      :class="{ 'is-active': entry.isCurrent }"
      class="mobile-nav-item">
      <span class="mobile-nav-icon">
        <component :is="entry.isCurrent && entry.activeIcon ? entry.activeIcon : entry.icon" aria-hidden="true" />
      </span>
      <span>{{ entry.title }}</span>
    </router-link>

    <button
      type="button"
      @click="isMenuOpen = !isMenuOpen"
      :class="{ 'is-active': isMenuOpen || isMoreActive }"
      :aria-expanded="isMenuOpen"
      aria-controls="main-navigation"
      class="mobile-nav-item">
      <span class="mobile-nav-icon">
        <icon-menu aria-hidden="true" />
      </span>
      <span>More</span>
    </button>
  </nav>
</template>

<script lang="ts" setup>
import IconMenu from '~icons/ion/menu';
import IconClose from '~icons/ion/close';
import IconLogoutOutline from '~icons/ion/log-out-outline';
import IconLogo from '~icons/custom/logo';
import DarkModeToggle from './DarkModeToggle.vue';
import LoadingContainer from './LoadingContainer.vue';
import Skeleton from './Skeleton.vue';
import Avatar from './Avatar.vue';

import { useStudentQuery } from '../../stores/studentStore';
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue';
import { useLogoutMutation } from '../../composables/auth';
import SemesterSelector from './SemesterSelector.vue';
import { breakpointsTailwind, useBreakpoints } from '@vueuse/core';
import { useNav } from '../../composables/nav';
import { useRoute } from 'vue-router';

const breakpoints = useBreakpoints(breakpointsTailwind);
const isBelowMd = breakpoints.smaller('md');
const isBelowLg = breakpoints.smaller('lg');
const isRail = computed(() => !isBelowMd.value && isBelowLg.value);

const { groupedEntries, entries, currentRouteName } = useNav();
const route = useRoute();
const isMenuOpen = ref(false);
const mobilePrimaryNames = ['home', 'finance', 'schedule', 'reports'];
const mobilePrimaryEntries = computed(() =>
  mobilePrimaryNames
    .map(name => entries.value.find(entry => entry.name === name))
    .filter((entry): entry is NonNullable<typeof entry> => Boolean(entry))
);
const isMoreActive = computed(() =>
  !mobilePrimaryNames.includes(String(currentRouteName.value ?? 'home'))
);
const { isLoading: isStudentLoading, avatarUrl, normalizedFirstName: studentFirstName, query: { data: student } } = useStudentQuery();
const { mutate: logout } = useLogoutMutation();

const handleEscape = (event: KeyboardEvent) => {
  if (event.key === 'Escape') isMenuOpen.value = false;
};

watch(() => route.fullPath, () => {
  isMenuOpen.value = false;
});

watch(isMenuOpen, (open) => {
  document.body.classList.toggle('overflow-hidden', open);
});

onMounted(() => {
  window.addEventListener('keydown', handleEscape);
});

onBeforeUnmount(() => {
  window.removeEventListener('keydown', handleEscape);
  document.body.classList.remove('overflow-hidden');
});
</script>

<style lang="postcss" scoped>
.main-navbar {
  @apply invisible pointer-events-none fixed inset-y-0 left-0 z-50 flex w-72 max-w-[86vw] -translate-x-full flex-col overflow-hidden border-r border-zinc-200/80 bg-white transition-transform duration-200 ease-out dark:border-primary-700 dark:bg-primary-900 md:visible md:w-20 md:translate-x-0 md:pointer-events-auto md:shadow-none lg:w-64;
  padding-top: var(--safe-area-inset-top);
  padding-bottom: var(--safe-area-inset-bottom);
  box-shadow: 8px 0 30px rgb(16 24 40 / 0.12);
}

.main-navbar.is-open {
  @apply visible translate-x-0 pointer-events-auto;
}

.brand-link {
  @apply flex-1;
}

.account-card {
  @apply transition-colors;
}

.nav-group-label {
  @apply mb-2 px-3 text-[0.6875rem] font-bold uppercase tracking-[0.12em] text-zinc-400 dark:text-primary-300;
}

.nav-item {
  @apply relative flex min-h-[2.75rem] w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-zinc-600 transition-colors hover:bg-zinc-100 hover:text-zinc-900 dark:text-primary-100 dark:hover:bg-primary-800 dark:hover:text-white;
}

.nav-item.is-active {
  @apply bg-primary-50 text-primary-700 dark:bg-primary-700 dark:text-white;
}

.nav-icon {
  @apply h-5 w-5 flex-shrink-0 text-primary-400 dark:text-primary-300;
}

.nav-item.is-active .nav-icon {
  @apply text-primary-600 dark:text-primary-100;
}

.nav-item.is-logout {
  @apply text-danger-600 hover:bg-danger-50 hover:text-danger-700 dark:text-danger-200 dark:hover:bg-danger-900;
}

.nav-item.is-logout .nav-icon {
  @apply text-danger-500 dark:text-danger-300;
}

.nav-text {
  @apply truncate;
}

.nav-subtitle {
  @apply hidden truncate text-xs font-normal text-zinc-400 dark:text-primary-300;
}

.mobile-nav {
  @apply fixed inset-x-0 bottom-0 z-30 grid grid-cols-5 border-t border-zinc-200/80 bg-white/90 px-2 pt-1.5 backdrop-blur-xl dark:border-primary-700 dark:bg-primary-900/90;
  padding-bottom: max(0.5rem, env(safe-area-inset-bottom));
  box-shadow: 0 -4px 20px rgb(16 24 40 / 0.06);
}

.dark .mobile-nav {
  box-shadow: 0 -4px 20px rgb(0 0 0 / 0.25);
}

.mobile-nav-item {
  @apply flex min-h-[3.25rem] flex-col items-center justify-center gap-1 text-[0.6875rem] font-medium text-zinc-500 transition-colors dark:text-primary-200;
}

.mobile-nav-icon {
  @apply flex h-7 w-12 items-center justify-center rounded-full transition-colors;
}

.mobile-nav-icon > :deep(svg) {
  @apply h-5 w-5;
}

.mobile-nav-item.is-active {
  @apply font-semibold text-primary-600 dark:text-white;
}

.mobile-nav-item.is-active .mobile-nav-icon {
  @apply bg-primary-50 text-primary-600 dark:bg-primary-700 dark:text-primary-100;
}

@media (min-width: 768px) and (max-width: 1023px) {
  .brand-link {
    @apply justify-center;
  }

  .account-card {
    @apply justify-center border-0 bg-transparent p-0 dark:bg-transparent;
  }

  .account-card > :last-child {
    @apply hidden;
  }

  .semester-wrap {
    @apply hidden;
  }

  .nav-group-label {
    @apply hidden;
  }

  .nav-item {
    @apply justify-center px-0 py-2.5;
  }

  .nav-text {
    @apply sr-only;
  }

  .nav-subtitle {
    @apply hidden;
  }

  .nav-item.is-logout {
    @apply min-h-[2.75rem];
  }
}
</style>
