<template>
  <div class="min-h-dvh bg-zinc-50 dark:bg-primary-900">
    <navbar />

    <div class="min-h-dvh md:pl-20 lg:pl-64">
      <loading-container :is-loading="!hasSemesterId || isLogoutProcessing" v-slot="{ isLoading }">
        <div v-if="isLoading" class="flex min-h-dvh items-center justify-center">
          <div class="flex flex-col items-center gap-3 text-sm text-zinc-500 dark:text-primary-200" role="status">
            <loader class="h-12 w-12" />
            <span>Loading your semester…</span>
          </div>
        </div>

        <div v-else class="min-h-dvh pb-24 md:pb-4">
          <router-view v-slot="{ Component, route }">
            <transition name="page">
              <component :is="Component" :key="route.fullPath" />
            </transition>
          </router-view>
        </div>
      </loading-container>
    </div>
  </div>
</template>

<script lang="ts" setup>
import Navbar from '../components/ui/Navbar.vue'
import { prefetchStudent, prefetchSemesterId, prefetchSemesterList, useAdditionalInfoQuery, currentSemesterIdKey } from '../stores/studentStore';
import LoadingContainer from '../components/ui/LoadingContainer.vue';
import Loader from '../components/ui/Loader.vue';
import { useQueryClient } from '@tanstack/vue-query';
import { useLogoutMutation } from '../composables/auth';
import { provide } from 'vue';
const queryClient = useQueryClient();

Promise.all([
  prefetchSemesterId(queryClient),
  prefetchSemesterList(queryClient),
  prefetchStudent(queryClient),
]);

const { isLoading: isLogoutProcessing } = useLogoutMutation();
const { currentSemesterId, hasSemesterId } = useAdditionalInfoQuery();
provide(currentSemesterIdKey, currentSemesterId);
</script>
