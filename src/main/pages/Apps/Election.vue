<template>
  <dashboard-scaffold container-class="page-container space-y-4 pb-28 pt-4 md:pb-10">
    <notification-container type="info" text="For demonstration purposes only." />

    <section class="surface-card overflow-hidden">
      <div class="flex flex-col gap-6 p-5 md:flex-row md:items-center md:justify-between md:p-6">
        <div class="max-w-md">
          <p class="text-sm font-medium text-zinc-500 dark:text-primary-200">Voting starts in</p>
          <p class="mt-1 text-4xl font-bold tracking-tight text-zinc-900 dark:text-white sm:text-5xl">
            00:00:00
          </p>
          <p class="mt-2 text-sm text-zinc-600 dark:text-primary-100">
            Cast your vote for the student council candidates once the timer ends.
          </p>
          <Button @click="voteModal?.open()" theme="primary" class="mt-5" text="Get started" />
        </div>
        <div class="mx-auto w-36 flex-shrink-0 sm:w-44 md:mr-4">
          <img :src="electionsSvg" alt="" class="h-auto w-full" />
        </div>
      </div>
    </section>

    <section aria-labelledby="candidates-heading" class="space-y-4">
      <div>
        <h2 id="candidates-heading" class="text-lg font-bold text-zinc-900 dark:text-white">Candidates</h2>
        <p class="text-sm text-zinc-500 dark:text-primary-200">Meet the students running for each position.</p>
      </div>

      <div v-if="isLoading" class="grid gap-3 sm:grid-cols-2 xl:grid-cols-3" aria-hidden="true">
        <div v-for="i in 6" :key="'candidate_skeleton_' + i" class="surface-card flex items-start gap-3 p-4">
          <div class="h-12 w-12 flex-shrink-0 animate-pulse rounded-full bg-zinc-200 dark:bg-primary-700"></div>
          <div class="flex-1 space-y-2">
            <div class="h-4 w-28 animate-pulse rounded bg-zinc-200 dark:bg-primary-700"></div>
            <div class="h-3.5 w-24 animate-pulse rounded bg-zinc-200 dark:bg-primary-700"></div>
            <div class="h-3.5 w-16 animate-pulse rounded bg-zinc-200 dark:bg-primary-700"></div>
          </div>
        </div>
      </div>

      <div v-else-if="Object.keys(candidatesByPosition).length === 0" class="surface-card">
        <empty-state
          :icon="IconPeople"
          title="No candidates found"
          description="Candidate information is not available right now. Please check back later." />
      </div>

      <template v-else>
        <div
          v-for="(candidates, position) in candidatesByPosition"
          :key="'candidates_' + position"
          class="space-y-2">
          <h3 class="text-base font-semibold text-zinc-900 dark:text-white">For {{ position }}</h3>
          <div class="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
            <article
              v-for="c in candidates"
              :key="'candidate_' + c.id"
              class="surface-card flex items-start gap-3 p-4">
              <div class="h-12 w-12 flex-shrink-0">
                <skeleton custom-class="h-full w-full rounded-full bg-zinc-200 dark:bg-primary-700">
                  <img
                    :src="c.imageUrl"
                    @error="($event.target as HTMLImageElement).src = '/default_avatar.png'"
                    class="h-full w-full rounded-full bg-zinc-200 object-cover object-center dark:bg-primary-700"
                    :alt="`${c.name} profile photo`" />
                </skeleton>
              </div>
              <div class="min-w-0">
                <h4 class="font-semibold text-zinc-900 dark:text-white">{{ nameCase(c.name) }}</h4>
                <p class="text-sm text-zinc-600 dark:text-primary-100">{{ c.course }}</p>
                <p class="text-sm text-zinc-500 dark:text-primary-200">{{ c.party }}</p>
              </div>
            </article>
          </div>
        </div>
      </template>
    </section>

    <vote-modal ref="voteModal" />
  </dashboard-scaffold>
</template>

<script lang="ts" setup>
import electionsSvg from '../../assets/election.svg';
import DashboardScaffold from '../../components/ui/DashboardScaffold.vue';
import { useElectionCandidatesQuery } from '../../stores/electionsStore';
import { nameCase } from '@foundernest/namecase';
import NotificationContainer from '../../components/ui/NotificationContainer.vue';
import EmptyState from '../../components/ui/EmptyState.vue';
import Skeleton from '../../components/ui/Skeleton.vue';
import VoteModal from '../../components/Apps/Election/VoteModal.vue';
import Button from '../../components/ui/Button.vue';
import { ref, computed } from 'vue';
import { Candidate } from '@myuic-api/types';
import IconPeople from '~icons/ion/people-outline';

const voteModal = ref<InstanceType<typeof VoteModal> | null>(null);
const { data, isLoading } = useElectionCandidatesQuery();
const candidatesByPosition = computed(() => {
  return (data.value ?? []).reduce<Record<string, Candidate[]>>((obj, c) => {
    if (!obj[c.position]) {
      obj[c.position] = [];
    }

    obj[c.position].push(c);
    return obj;
  }, {});
});
</script>
