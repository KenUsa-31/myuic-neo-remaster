<template>
  <dashboard-scaffold container-class="page-container space-y-4 pb-28 pt-4 md:pb-10">
    <loading-container :is-loading="isLoading" v-slot="{ isLoading }">
      <div class="mb-3 flex flex-wrap items-end justify-between gap-2">
        <div>
          <h2 class="text-lg font-bold text-zinc-900 dark:text-white">Available for Evaluation</h2>
          <p class="text-sm text-zinc-500 dark:text-primary-200">
            Select a course to begin evaluating your instructor.
          </p>
        </div>
        <badge v-if="!isLoading && openedEvaluationList.length > 0" theme="info">
          {{ openedEvaluationList.length }} {{ openedEvaluationList.length === 1 ? 'course' : 'courses' }}
        </badge>
      </div>

      <div v-if="isLoading" class="grid gap-3 sm:grid-cols-2" aria-hidden="true">
        <div v-for="i in 4" :key="'evaluation_skeleton_' + i" class="surface-card flex items-center gap-3 p-4">
          <div class="h-12 w-12 flex-shrink-0 animate-pulse rounded-full bg-zinc-200 dark:bg-primary-700"></div>
          <div class="flex-1 space-y-2">
            <div class="h-4 w-32 animate-pulse rounded bg-zinc-200 dark:bg-primary-700"></div>
            <div class="h-3.5 w-24 animate-pulse rounded bg-zinc-200 dark:bg-primary-700"></div>
          </div>
        </div>
      </div>

      <div v-else-if="openedEvaluationList.length === 0" class="surface-card">
        <empty-state
          :title="notOpenCount != 0 ? 'Evaluation is not yet open.' : 'All courses have already been evaluated.'"
          :description="notOpenCount != 0 ? 'Your instructors have not opened their evaluation yet. Check back later.' : 'Great work. There are no remaining courses to evaluate.'">
          <template #icon>
            <div class="flex h-14 w-14 items-center justify-center rounded-full bg-zinc-100 dark:bg-primary-700">
              <clearance-status-icon
                :status="notOpenCount != 0 ? 'not_cleared' : 'cleared'"
                class="h-8 w-8" />
            </div>
          </template>
        </empty-state>
      </div>

      <div v-else class="grid gap-3 sm:grid-cols-2">
        <button
          v-for="(sub, sub_idx) in openedEvaluationList"
          :key="'sub_' + sub.code + '_' + sub.type"
          type="button"
          @click="evaluateCourse(sub)"
          class="surface-card flex w-full items-center justify-between gap-4 p-4 text-left transition-colors hover:border-primary-300 hover:bg-zinc-50 dark:hover:border-primary-600 dark:hover:bg-primary-700">
          <div class="flex min-w-0 items-center gap-3">
            <div class="h-12 w-12 flex-shrink-0">
              <skeleton
                :delay="(sub_idx + 1) * 250"
                custom-class="h-full w-full rounded-full bg-zinc-200 dark:bg-primary-700">
                <div
                  :style="{ backgroundImage: `url(${sub.instructorImageUrl})` }"
                  class="h-full w-full rounded-full bg-zinc-200 bg-cover bg-center dark:bg-primary-700"></div>
              </skeleton>
            </div>
            <div class="min-w-0">
              <skeleton :delay="(sub_idx + 1) * 250" custom-class="mb-2 h-4 w-32 bg-zinc-200">
                <h3 class="truncate font-semibold text-zinc-900 dark:text-white">{{ sub.name }}</h3>
              </skeleton>
              <skeleton :delay="(sub_idx + 1) * 250" custom-class="h-3.5 w-24 bg-zinc-200">
                <p class="truncate text-sm text-zinc-500 dark:text-primary-200">
                  {{ sub.instructor }} · {{ sub.type === 'Lec' ? 'Lecture' : 'Laboratory' }}
                </p>
              </skeleton>
            </div>
          </div>
          <icon-chevron-right aria-hidden="true" class="h-5 w-5 flex-shrink-0 text-primary-400" />
        </button>
      </div>
    </loading-container>

    <!-- Modal -->
    <evaluation-modal
      v-for="c in currentlyEvaluated"
      :key="'eval_' + c[0].code + '_' + c[0].type"
      @close="closeCourseEvaluation(c[0])"
      :courses="c"
      open />
  </dashboard-scaffold>
</template>

<script lang="ts" setup>
import LoadingContainer from '../../components/ui/LoadingContainer.vue';
import IconChevronRight from '~icons/ion/chevron-right';
import DashboardScaffold from '../../components/ui/DashboardScaffold.vue';
import Skeleton from '../../components/ui/Skeleton.vue';
import { useEvaluationListQuery } from '../../stores/evaluationStore';
import EvaluationModal from '../../components/Apps/Evaluation/EvaluationModal.vue';
import ClearanceStatusIcon from '../../components/Clearance/ClearanceStatusIcon.vue';
import { computed, ref } from 'vue';
import { CourseEvaluationEntry } from '@myuic-api/types';
import EmptyState from '../../components/ui/EmptyState.vue';
import Badge from '../../components/ui/Badge.vue';

type Entries = [CourseEvaluationEntry] | [CourseEvaluationEntry, CourseEvaluationEntry];

const { isLoading, getEntriesByStatus } = useEvaluationListQuery();
const openedEvaluationList = getEntriesByStatus('open');
const notOpenCount = computed(() => getEntriesByStatus('not_open').value.length);
const currentlyEvaluated = ref<Entries[]>([]);
const closeCourseEvaluation = (c: CourseEvaluationEntry) => {
  const idx = currentlyEvaluated.value.findIndex(e => e[0].code === c.code && e[0].type === c.type);
  if (idx !== -1) {
    currentlyEvaluated.value.splice(idx, 1);
  }
};

const evaluateCourse = (...c: CourseEvaluationEntry[]) => {
  const additionalEntry = openedEvaluationList.value.find(cc => cc.code === c[0].code && cc.type !== c[0].type);
  const finalEntries: CourseEvaluationEntry[] = [];
  if (typeof additionalEntry !== 'undefined') {
    finalEntries.push(additionalEntry);
  }

  finalEntries.push(...c);
  if (currentlyEvaluated.value.length !== 0) {
    currentlyEvaluated.value.splice(0, currentlyEvaluated.value.length);
  }

  currentlyEvaluated.value.push(finalEntries as Entries);
};
</script>
