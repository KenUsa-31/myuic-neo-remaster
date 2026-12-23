<template>
  <dashboard-scaffold title="About" container-class="page-container pb-28 pt-6 md:pb-10">
    <div class="mx-auto flex max-w-md flex-col items-center py-4 text-center">
      <div class="flex h-20 w-20 items-center justify-center rounded-3xl border border-primary-100 bg-primary-50/70 dark:border-primary-700 dark:bg-primary-850">
        <icon-logo class="h-14 w-14 text-primary-500 dark:text-primary-200" aria-hidden="true" />
      </div>
      <h2 class="mt-4 text-2xl font-bold tracking-tight text-zinc-900 dark:text-white">MyUIC <span class="font-medium text-primary-500 dark:text-primary-200">Neo</span></h2>
      <p class="mt-2 text-sm text-zinc-600 dark:text-primary-100">
        A student-made portal concept focused on making UIC student information easier to find and act on.
      </p>

      <dl class="surface-card mt-8 w-full divide-y divide-zinc-200/80 p-4 text-left text-sm dark:divide-primary-700">
        <div class="flex items-center justify-between gap-4 py-2 first:pt-0 last:pb-0">
          <dt class="text-zinc-500 dark:text-primary-200">Version</dt>
          <dd class="font-semibold text-zinc-900 dark:text-white">{{ fullVersion }}</dd>
        </div>
        <div class="flex items-center justify-between gap-4 py-2 first:pt-0 last:pb-0">
          <dt class="text-zinc-500 dark:text-primary-200">License</dt>
          <dd>
            <a
              class="font-semibold text-primary-600 underline-offset-2 hover:underline dark:text-primary-200"
              href="https://github.com/nedpals/myuic-neo/blob/master/LICENSE"
              target="_blank"
              rel="noreferrer">
              AGPL-3.0
            </a>
          </dd>
        </div>
      </dl>

      <p class="mt-6 text-xs text-zinc-500 dark:text-primary-300">
        Original project by Ned Palacios and contributors.<br />
        Remastered by <a class="font-medium text-primary-600 hover:underline dark:text-primary-200" href="https://github.com/KenUsa-31" target="_blank" rel="noreferrer">Ken Usa</a>.
      </p>
    </div>
  </dashboard-scaffold>
</template>

<script lang="ts" setup>
import IconLogo from '~icons/custom/logo';
import { useMeta } from '../composables/meta';
import DashboardScaffold from '../components/ui/DashboardScaffold.vue';

const { fullVersion } = useMeta();
</script>
