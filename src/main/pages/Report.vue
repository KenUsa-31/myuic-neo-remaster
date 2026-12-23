<template>
  <dashboard-scaffold :subtitle="currentSemester.label" container-class="page-container space-y-4 pb-28 pt-4 md:pb-10">
    <template #actions>
      <Button theme="primary" @click="printPdf" :icon="IconPrint" text="Print PDF" />
      <Button theme="light" @click="isComputationModalOpen = true" :icon="IconFormula" text="View formula" />
    </template>

    <modal v-model:open="isComputationModalOpen" title="How GWA is computed">
      <div class="space-y-4 py-2">
        <p class="text-sm text-zinc-600 dark:text-primary-100">
          The General Weighted Average (GWA) is computed by multiplying each final grade by its course units, adding those products together, and dividing by the total units.
        </p>
        <img :src="computationFormulaImg" alt="GWA computation formula" class="h-auto w-full rounded-xl bg-white p-3" />
      </div>
    </modal>

    <loading-container :is-loading="isLoading" v-slot="{ isLoading }">
      <div v-if="isLoading" class="space-y-4">
        <div class="grid grid-cols-2 gap-3">
          <div v-for="i in 2" :key="'summary_skeleton_' + i" class="surface-card p-4">
            <div class="h-4 w-16 animate-pulse rounded bg-zinc-200"></div>
            <div class="mt-3 h-10 w-24 animate-pulse rounded-lg bg-zinc-200"></div>
          </div>
        </div>
        <div class="grid grid-cols-2 gap-3">
          <div v-for="i in 2" :key="'stat_skeleton_' + i" class="surface-card p-4">
            <div class="h-3.5 w-24 animate-pulse rounded bg-zinc-200"></div>
            <div class="mt-2 h-6 w-16 animate-pulse rounded bg-zinc-200"></div>
          </div>
        </div>
        <div class="grid gap-3 lg:grid-cols-2">
          <div v-for="i in 4" :key="'course_skeleton_' + i" class="surface-card p-4">
            <div class="h-5 w-40 animate-pulse rounded bg-zinc-200"></div>
            <div class="mt-2 h-4 w-28 animate-pulse rounded bg-zinc-200"></div>
            <div class="mt-4 h-16 w-full animate-pulse rounded-xl bg-zinc-100 dark:bg-primary-700"></div>
          </div>
        </div>
      </div>

      <div v-else class="space-y-4">
        <div class="grid grid-cols-2 gap-3">
          <section class="surface-card p-4 md:p-5">
            <p class="text-sm font-semibold text-zinc-500 dark:text-primary-200">Units enrolled</p>
            <p class="mt-1 text-3xl font-bold text-zinc-900 dark:text-white md:text-4xl">{{ overallUnits }}</p>
            <p class="mt-1 text-sm text-zinc-500 dark:text-primary-200">Across listed courses</p>
          </section>

          <section class="surface-card p-4 md:p-5">
            <p class="text-sm font-semibold text-zinc-500 dark:text-primary-200">{{ isIncomplete ? 'Partial GWA' : 'General Weighted Average' }}</p>
            <p class="mt-1 text-3xl font-bold text-primary-600 dark:text-primary-200 md:text-4xl">{{ overallAverage }}</p>
            <p class="mt-1 text-sm text-zinc-500 dark:text-primary-200">{{ isIncomplete ? 'Updates as grades are completed' : 'Across all graded courses' }}</p>
          </section>
        </div>

        <div class="grid grid-cols-2 gap-3">
          <section class="surface-card p-4">
            <p class="text-sm text-zinc-500 dark:text-primary-200">Final grades posted</p>
            <p class="mt-1 text-2xl font-semibold text-zinc-900 dark:text-white">{{ gradedCourseCount }} <span class="text-base font-normal text-zinc-500 dark:text-primary-200">of {{ courseCount }}</span></p>
          </section>
          <section class="surface-card p-4">
            <p class="text-sm text-zinc-500 dark:text-primary-200">Awaiting final grades</p>
            <p class="mt-1 text-2xl font-semibold text-zinc-900 dark:text-white">{{ incompleteCourseCount }}</p>
          </section>
        </div>

        <section aria-labelledby="courses-heading">
          <div class="mb-3 flex items-end justify-between gap-2">
            <div>
              <h2 id="courses-heading" class="text-lg font-bold text-zinc-900 dark:text-white">Courses</h2>
              <p class="text-sm text-zinc-500 dark:text-primary-200">Term scores and the final grade for each course.</p>
            </div>
            <badge v-if="isIncomplete" theme="info">Some final grades pending</badge>
            <badge v-else theme="success">All final grades posted</badge>
          </div>

          <p class="mb-3 rounded-xl border border-info-200 bg-info-50 px-4 py-3 text-sm leading-relaxed text-info-800 dark:border-primary-700 dark:bg-primary-850 dark:text-primary-100">
            Prelim, Midterm, and Finals are term scores. The final grade is used to calculate your GWA. A dash means the grade is not available yet.
          </p>

          <div v-if="!reportData || reportData.report.courses.length === 0" class="surface-card">
            <empty-state
              :icon="IconUnknown"
              title="No grades found"
              description="Grades will appear here once they are posted for this semester." />
          </div>

          <div v-else class="space-y-3">
            <article
              v-for="(ar, i) in reportData.report.courses"
              :key="'_sub_' + i"
              class="surface-card overflow-hidden">
              <div class="flex items-center justify-between gap-4 p-4 md:px-5">
                <div class="min-w-0 flex-1">
                  <div class="flex flex-wrap items-center gap-2">
                    <span class="font-semibold text-zinc-900 dark:text-white">{{ ar.code }}</span>
                    <badge theme="neutral" size="sm">{{ ar.units }} {{ ar.units === 1 ? 'unit' : 'units' }}</badge>
                    <badge theme="neutral" size="sm">{{ ar.type == 'Lec' ? 'Lecture' : ar.type == 'Lab' ? 'Laboratory' : 'Unknown' }}</badge>
                  </div>
                  <h3 class="mt-1 text-base font-semibold leading-snug text-zinc-800 dark:text-primary-50">{{ ar.name }}</h3>
                </div>

                <div class="min-w-[5.25rem] flex-shrink-0 rounded-xl bg-primary-50 px-3 py-2 text-center dark:bg-primary-900">
                  <p class="text-[0.65rem] font-semibold uppercase tracking-wide text-zinc-500 dark:text-primary-200">Final grade</p>
                  <p class="mt-0.5 text-2xl font-bold text-primary-600 dark:text-primary-200">
                    {{ typeof ar.overallGrade === 'number' && ar.overallGrade > 40 && gradeMatchesOverall(ar) ? ar.overallGrade : '—' }}
                  </p>
                </div>
              </div>

              <dl class="grid grid-cols-3 gap-2 border-t border-zinc-100 bg-zinc-50/70 p-3 text-center dark:border-primary-700 dark:bg-primary-850/60 md:px-5">
                <div v-for="(gLabel, gKey) in gradeKeysAndLabels" :key="'grade_' + gKey" class="rounded-lg bg-white px-2 py-2 dark:bg-primary-800">
                  <dt class="text-xs font-medium text-zinc-500 dark:text-primary-200">{{ gLabel }}</dt>
                  <dd class="mt-1 text-lg font-semibold text-zinc-800 dark:text-white">
                    {{ typeof ar[gKey] === 'number' && ar[gKey] > 40 ? ar[gKey] : '—' }}
                  </dd>
                </div>
              </dl>
            </article>
          </div>
        </section>
      </div>
    </loading-container>

    <pdf-viewer ref="pdfViewer" :default-pdf-name="`Report - ${currentSemester.label}`" />
  </dashboard-scaffold>
</template>

<script lang="ts" setup>
import { CourseReport } from '@myuic-api/types';

import DashboardScaffold from '../components/ui/DashboardScaffold.vue';
import LoadingContainer from '../components/ui/LoadingContainer.vue';
import Badge from '../components/ui/Badge.vue';
import EmptyState from '../components/ui/EmptyState.vue';
import IconPrint from '~icons/ion/print';
import IconUnknown from '~icons/ion/help-circle-outline';
import PdfViewer from '../components/ui/PdfViewer.vue';
import Modal from '../components/ui/Modal.vue';
import IconFormula from '~icons/fluent/math-formula-16-filled';
import Button from '../components/ui/Button.vue';

import { generateAcademicRecordsPDF, useAcademicRecordsQuery } from '../stores/academicRecordStore';
import { catchAndNotifyError } from '../utils';
import { computed, inject, readonly, ref } from 'vue';

import { currentSemesterIdKey, useAdditionalInfoQuery } from '../stores/studentStore';
import { notify } from 'notiwind';

import computationFormulaImg from '../assets/computation-formula.png';

const isComputationModalOpen = ref(false);
const pdfViewer = ref<InstanceType<typeof PdfViewer>>();
const currentSemesterId = inject(currentSemesterIdKey);
const { currentSemester } = useAdditionalInfoQuery(currentSemesterId);
const {
  isLoading,
  reportData,
  overallAverage,
  overallUnits,
  isIncomplete
} = useAcademicRecordsQuery(currentSemesterId!);
const courseCount = computed(() => reportData.value?.report.courses.length ?? 0);
const gradedCourseCount = computed(() => reportData.value?.report.courses.filter(course =>
  typeof course.overallGrade === 'number' && course.overallGrade > 40
).length ?? 0);
const incompleteCourseCount = computed(() => courseCount.value - gradedCourseCount.value);

const gradeKeysAndLabels = readonly({
  'prelimGrade': 'Prelim',
  'midtermGrade': 'Midterms',
  'finalsGrade': 'Finals'
});

function gradeMatchesOverall(ar: CourseReport) {
  if (ar.prelimGrade == 40 || ar.midtermGrade == 40 || ar.finalsGrade == 40) {
    return false;
  }
  return true;
}

async function printPdf() {
  try {
    const { close } = notify({ type: 'info', text: 'Downloading PDF...' }, Infinity);
    const pdfData = await generateAcademicRecordsPDF(currentSemesterId!.value!.toString());
    close();
    pdfViewer.value?.open(pdfData);
  } catch (e) {
    catchAndNotifyError(e);
  }
}
</script>
