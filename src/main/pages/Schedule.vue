<template>
  <dashboard-scaffold :subtitle="currentSemester.label" container-class="page-container space-y-4 pb-28 pt-4 md:pb-10">
    <template #actions>
      <Button theme="primary" :disabled="!scheduleList" @click="printPdf" :icon="IconPrint" text="Print PDF" />
    </template>

    <section class="surface-card p-4">
      <div class="flex flex-col gap-3 lg:flex-row lg:items-center">
        <div>
          <p class="mb-2 text-xs font-semibold uppercase tracking-wide text-zinc-500 dark:text-primary-200">Class type</p>
          <div role="group" aria-label="Filter by class type" class="grid grid-cols-3 rounded-xl bg-zinc-100 p-1 dark:bg-primary-900">
            <button
              v-for="type in (['Lec', 'Lab', 'All'] as UseScheduleQueryOptions['type'][])"
              :key="type"
              type="button"
              :disabled="!scheduleList"
              :aria-pressed="scheduleQuerySettings.type === type"
              @click="scheduleQuerySettings.type = type"
              :class="scheduleQuerySettings.type === type
                ? 'bg-white text-zinc-900 shadow-sm dark:bg-primary-700 dark:text-white'
                : 'text-zinc-600 hover:text-zinc-900 dark:text-primary-200 dark:hover:text-white'"
              class="min-h-[2.25rem] rounded-lg px-3 text-sm font-semibold transition-colors disabled:opacity-50">
              {{ type === 'All' ? 'All types' : type === 'Lec' ? 'Lecture' : 'Laboratory' }}
            </button>
          </div>
        </div>

        <div v-if="isLoading || isTermBased" class="lg:ml-2">
          <p class="mb-2 text-xs font-semibold uppercase tracking-wide text-zinc-500 dark:text-primary-200">Term</p>
          <Listbox as="div" class="relative w-full lg:w-44" v-model="scheduleQuerySettings.term">
            <ListboxButton
              :as="Button"
              class="w-full !justify-between text-sm"
              :disabled="isLoading || !isTermBased"
              with-icon>
              <span>{{ availableTerms[scheduleQuerySettings.term] }}</span>
              <icon-chevron-down aria-hidden="true" class="h-4 w-4 text-primary-400" />
            </ListboxButton>
            <transition
              enter-active-class="transition duration-100 ease-out"
              enter-from-class="transform scale-95 opacity-0"
              enter-to-class="transform scale-100 opacity-100"
              leave-active-class="transition duration-75 ease-out"
              leave-from-class="transform scale-100 opacity-100"
              leave-to-class="transform scale-95 opacity-0">
              <ListboxOptions class="absolute z-20 mt-1 max-h-56 w-full overflow-auto rounded-xl border border-zinc-200 bg-white py-1 text-sm shadow-lg focus:outline-none dark:border-primary-700 dark:bg-primary-800">
                <ListboxOption as="template" :key="`term_${term}`" :value="term" v-for="(termLabel, term) in availableTerms">
                  <li :class="[scheduleQuerySettings.term == term ? 'bg-primary-50 text-primary-700 dark:bg-primary-700 dark:text-white' : '', 'relative cursor-pointer select-none py-2.5 pl-3 pr-9 hover:bg-zinc-100 dark:hover:bg-primary-700']">
                    {{ termLabel }}
                  </li>
                </ListboxOption>
              </ListboxOptions>
            </transition>
          </Listbox>
        </div>

        <div class="flex items-end lg:ml-auto">
          <Button
            v-if="!hasAlternates || isLoading"
            theme="light"
            :disabled="!scheduleList"
            :aria-pressed="scheduleQuerySettings.isAlternate"
            @click="scheduleQuerySettings.isAlternate = !scheduleQuerySettings.isAlternate">
            {{ scheduleQuerySettings.isAlternate ? 'Alternate schedule: On' : 'Alternate schedule: Off' }}
          </Button>
        </div>
      </div>
    </section>

    <loading-container :is-loading="isLoading" v-slot="{ isLoading }">
      <div v-if="isLoading" class="flex flex-col gap-4" aria-hidden="true">
        <section v-for="i in 3" :key="'schedule_skeleton_' + i" class="flex flex-col gap-2 md:flex-row md:items-start">
          <div class="h-10 w-full flex-shrink-0 animate-pulse rounded-xl bg-zinc-100 dark:bg-primary-800 md:h-24 md:w-28"></div>
          <div class="flex min-w-0 flex-1 flex-col gap-2">
            <div class="surface-card flex overflow-hidden">
              <div class="h-24 w-20 flex-shrink-0 animate-pulse bg-zinc-100 dark:bg-primary-700 sm:w-24"></div>
              <div class="flex-1 space-y-2 p-4">
                <div class="h-4 w-40 animate-pulse rounded bg-zinc-200 dark:bg-primary-700"></div>
                <div class="h-3.5 w-32 animate-pulse rounded bg-zinc-200 dark:bg-primary-700"></div>
              </div>
            </div>
          </div>
        </section>
      </div>

      <empty-state
        v-else-if="!scheduleList"
        :icon="IconCalendar"
        title="No schedule found"
        description="There are no classes listed for this semester, or the schedule could not be loaded." />

      <div v-else class="flex flex-col gap-4">
        <section
          v-for="(courses, day) in scheduleList"
          :key="'sched_' + day"
          class="flex flex-col gap-2 md:flex-row md:items-start">
          <div
            :class="[!isLoading && days[day] === currentDay
              ? 'bg-primary-500 text-white dark:bg-primary-700'
              : 'bg-zinc-100 text-zinc-600 dark:bg-primary-800 dark:text-primary-100']"
            class="flex min-h-[2.25rem] w-full flex-shrink-0 items-center justify-between rounded-xl px-3 py-1.5 text-sm font-semibold md:w-28 md:flex-col md:items-start md:justify-start md:py-3">
            <span>{{ days[day] }}</span>
            <span v-if="!isLoading && days[day] === currentDay" class="text-xs font-medium opacity-90 md:mt-1">Today</span>
            <span v-else-if="!isLoading" class="text-xs font-normal opacity-70 md:mt-1">{{ courses.length }} {{ courses.length === 1 ? 'class' : 'classes' }}</span>
          </div>

          <div class="flex min-w-0 flex-1 flex-col gap-2">
            <div v-if="courses.length === 0 && !isLoading" class="surface-card px-4 py-3 text-sm text-zinc-500 dark:text-primary-200">
              No classes
            </div>

            <article
              v-for="(sub, i) in courses"
              :key="`${day}_courses_${i}`"
              class="surface-card flex overflow-hidden">
              <div
                :class="[!isLoading && days[day] === currentDay ? 'bg-primary-100 dark:bg-primary-600' : 'bg-zinc-100 dark:bg-primary-700']"
                class="flex w-20 flex-shrink-0 items-center justify-center px-2 py-4 text-center text-sm font-semibold text-zinc-700 dark:text-white sm:w-24">
                <skeleton custom-class="mb-1 h-4 w-14 bg-zinc-200">
                  <span>{{ sub.code }}</span>
                </skeleton>
              </div>

              <div class="min-w-0 flex-1 px-4 py-3">
                <skeleton custom-class="mb-2 h-4 w-32 bg-zinc-200">
                  <div class="flex flex-wrap items-center gap-x-2 gap-y-1">
                    <h3 class="font-semibold text-zinc-900 dark:text-white">{{ sub.name }}</h3>
                    <badge
                      v-for="type in sub.types"
                      :key="type"
                      :theme="type === 'Lec' ? 'success' : 'info'"
                      size="sm">
                      {{ type === 'Lec' ? 'Lecture' : 'Laboratory' }}
                    </badge>
                  </div>
                </skeleton>
                <p class="text-sm text-zinc-500 dark:text-primary-200">
                  {{ sub.fromTime }}{{ sub.fromTime ? ' – ' : '' }}{{ sub.toTime }}
                  <template v-if="sub.instructor"> · {{ sub.instructor }}</template>
                  <template v-if="sub.room"> · {{ sub.room }}</template>
                </p>
              </div>
            </article>
          </div>
        </section>
      </div>
    </loading-container>

    <pdf-viewer ref="pdfViewer" :default-pdf-name="`Schedule - ${currentSemester.label}`" />
  </dashboard-scaffold>
</template>

<script lang="ts" setup>
import { Listbox, ListboxButton, ListboxOptions, ListboxOption } from '@headlessui/vue';
import Badge from '../components/ui/Badge.vue';
import EmptyState from '../components/ui/EmptyState.vue';
import LoadingContainer from '../components/ui/LoadingContainer.vue';
import IconChevronDown from '~icons/ion/chevron-down';
import IconCalendar from '~icons/ion/calendar-clear-outline';
import { useAdditionalInfoQuery, currentSemesterIdKey } from '../stores/studentStore';
import { catchAndNotifyError, formatDatetime, now } from '../utils';
import DashboardScaffold from '../components/ui/DashboardScaffold.vue';
import Skeleton from '../components/ui/Skeleton.vue';
import { inject, reactive, ref, watch } from 'vue';
import IconPrint from '~icons/ion/print';
import { generateSchedulePDF, useSchedulesQuery, UseScheduleQueryOptions, days } from '../stores/scheduleStore';
import { notify } from 'notiwind';
import PdfViewer from '../components/ui/PdfViewer.vue';
import Button from '../components/ui/Button.vue';

const pdfViewer = ref<InstanceType<typeof PdfViewer>>();
const currentSemesterId = inject(currentSemesterIdKey);
const { currentSemester, hasSemesterId } = useAdditionalInfoQuery(currentSemesterId);
const currentDay = ref(formatDatetime(now, 'EEE'));
const scheduleQuerySettings = reactive<UseScheduleQueryOptions>({
  isAlternate: false,
  term: '1stT',
  type: 'All'
});

const { scheduleList, hasAlternates, isLoading, isTermBased } = useSchedulesQuery(currentSemesterId!, scheduleQuerySettings);
const { data: pdfData, isSuccess, refetch } = generateSchedulePDF(currentSemesterId!);
const availableTerms = { '1stT': '1st Term', '2ndT': '2nd Term' };

function determineTerm(): '1stT' | '2ndT' {
  if (!isTermBased.value || !currentSemester.value || currentSemester.value.label.startsWith('Summer')) {
    return '1stT';
  }

  // end of 1st term is december (minus 5 months = august)
  // end of 2nd term is may (minus 5 months = january)
  let endingMonthIdx = 11;
  if (currentSemester.value.label.startsWith('Second Semester')) {
    endingMonthIdx = 5;
  }

  // get the month where term would change (october for 1st, march for 2nd)
  const centerIdx = endingMonthIdx - 3;
  const monthIdx = now.getMonth();

  if (monthIdx >= centerIdx) {
    return '2ndT';
  }

  return '1stT';
}

async function printPdf() {
  try {
    if (!hasSemesterId) return;
    const { close } = notify({ type: 'info', text: 'Downloading PDF...' }, Infinity);
    await refetch();
    close();

    if (!isSuccess.value) return;
    pdfViewer.value!.open(pdfData.value!);
  } catch (e) {
    catchAndNotifyError(e);
  }
}

watch(currentSemester, () => {
  if (currentSemester.value) {
    scheduleQuerySettings.term = determineTerm();
  }
});
</script>
