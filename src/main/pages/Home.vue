<template>
  <dashboard-scaffold>
    <div class="page-container space-y-5 pb-28 pt-5 md:pb-10">
      <div class="-mb-2 flex justify-end lg:hidden">
        <semester-selector compact />
      </div>

      <section
        :class="heroTone"
        class="flex items-center justify-between gap-4 rounded-2xl border border-zinc-200 bg-gradient-to-r p-5 dark:border-primary-700 md:p-6">
        <div class="min-w-0">
          <p class="text-sm text-zinc-500 dark:text-primary-200">{{ todayDate }}</p>
          <loading-container :is-loading="isStudentLoading">
            <skeleton custom-class="h-8 w-64 max-w-full rounded-lg">
              <h1 class="mt-1 text-2xl font-bold text-zinc-900 dark:text-white md:text-3xl">
                {{ welcomeGreeting }}, {{ studentFirstName }}!
              </h1>
            </skeleton>
          </loading-container>
          <p class="mt-1 text-sm text-zinc-600 dark:text-primary-100">
            Here is what needs your attention and what is coming up today.
          </p>
        </div>
        <div
          :class="iconTone"
          class="hidden h-14 w-14 flex-shrink-0 items-center justify-center rounded-2xl bg-white/70 dark:bg-primary-900/50 sm:flex">
          <component :is="periodIcon" aria-hidden="true" class="h-8 w-8" />
        </div>
      </section>

      <loading-container :is-loading="isAttentionLoading" v-slot="{ isLoading }">
        <div v-if="isLoading" class="grid gap-3 md:grid-cols-2 xl:grid-cols-3" aria-hidden="true">
          <div v-for="i in 2" :key="'attention_skeleton_' + i" class="surface-card flex items-start gap-3 p-4">
            <div class="h-10 w-10 flex-shrink-0 animate-pulse rounded-xl bg-zinc-200 dark:bg-primary-700"></div>
            <div class="flex-1 space-y-2">
              <div class="h-4 w-16 animate-pulse rounded-full bg-zinc-200 dark:bg-primary-700"></div>
              <div class="h-4 w-40 max-w-full animate-pulse rounded bg-zinc-200 dark:bg-primary-700"></div>
              <div class="h-3.5 w-48 max-w-full animate-pulse rounded bg-zinc-200 dark:bg-primary-700"></div>
            </div>
          </div>
        </div>

        <section v-else-if="alerts.length > 0" aria-labelledby="attention-heading">
          <div class="mb-2 flex items-center justify-between">
            <h2 id="attention-heading" class="text-base font-bold text-zinc-900 dark:text-white">Needs attention</h2>
            <span class="text-sm text-zinc-500 dark:text-primary-200">{{ alerts.length }} {{ alerts.length === 1 ? 'item' : 'items' }}</span>
          </div>
          <div class="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
            <router-link
              v-for="alert in alerts"
              :key="alert.title"
              :to="alert.to"
              :class="alert.border"
              class="group flex items-start gap-3 rounded-2xl border bg-white p-4 transition-colors hover:bg-zinc-50 dark:bg-primary-800 dark:hover:bg-primary-700">
              <div :class="alert.iconBg" class="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-xl">
                <component :is="alert.icon" aria-hidden="true" class="h-5 w-5" />
              </div>
              <div class="min-w-0 flex-1">
                <badge :theme="alert.theme">{{ alert.badge }}</badge>
                <p class="mt-1.5 font-semibold text-zinc-900 dark:text-white">{{ alert.title }}</p>
                <p class="mt-0.5 text-sm text-zinc-600 dark:text-primary-200">{{ alert.description }}</p>
                <span class="mt-2 inline-flex items-center gap-1 text-sm font-semibold text-primary-600 dark:text-primary-200">
                  {{ alert.action }}
                  <icon-arrow aria-hidden="true" class="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
                </span>
              </div>
            </router-link>
          </div>
        </section>

        <section
          v-else
          class="flex items-center gap-3 rounded-2xl border border-success-200 bg-success-50 px-4 py-3 text-success-800 dark:border-success-700 dark:bg-success-900 dark:text-success-100">
          <icon-check aria-hidden="true" class="h-5 w-5 flex-shrink-0" />
          <p class="text-sm font-medium">You're all caught up. No clearance, balance, or grade issues need attention right now.</p>
        </section>
      </loading-container>

      <div class="grid gap-3 sm:grid-cols-2">
        <loading-container :is-loading="isAcademicLoading" v-slot="{ isLoading }">
          <div v-if="isLoading" class="surface-card flex h-full flex-col p-4" aria-hidden="true">
            <div class="flex items-start justify-between gap-3">
              <div class="space-y-2">
                <div class="h-4 w-28 animate-pulse rounded bg-zinc-200 dark:bg-primary-700"></div>
                <div class="h-8 w-24 animate-pulse rounded-lg bg-zinc-200 dark:bg-primary-700"></div>
              </div>
              <div class="h-9 w-9 animate-pulse rounded-lg bg-zinc-200 dark:bg-primary-700"></div>
            </div>
            <div class="mt-4 h-1.5 w-full animate-pulse rounded-full bg-zinc-200 dark:bg-primary-700"></div>
            <div class="mt-2 h-4 w-40 animate-pulse rounded bg-zinc-200 dark:bg-primary-700"></div>
          </div>
          <router-link
            v-else
            :to="{ name: 'reports' }"
            class="surface-card group flex h-full flex-col p-4 transition-colors hover:border-primary-300 hover:bg-zinc-50 dark:hover:border-primary-600 dark:hover:bg-primary-700">
            <div class="flex items-start justify-between gap-3">
              <div>
                <p class="text-sm font-semibold text-zinc-500 dark:text-primary-200">Academic progress</p>
                <div class="mt-1 flex items-baseline gap-2">
                  <span class="text-3xl font-bold text-zinc-900 dark:text-white">{{ overallAverage }}</span>
                  <span class="text-sm text-zinc-500 dark:text-primary-200">{{ isIncomplete ? 'Partial GWA' : 'GWA' }}</span>
                </div>
              </div>
              <div class="rounded-lg bg-primary-50 p-2 text-primary-600 dark:bg-primary-700 dark:text-primary-100">
                <icon-chart aria-hidden="true" class="h-5 w-5" />
              </div>
            </div>
            <div class="mt-4 h-1.5 overflow-hidden rounded-full bg-zinc-100 dark:bg-primary-900">
              <div class="h-full rounded-full bg-primary-500 transition-[width]" :style="{ width: `${gradedPercent}%` }"></div>
            </div>
            <div class="mt-2 flex items-center justify-between gap-2 text-sm text-zinc-500 dark:text-primary-200">
              <span>{{ gradedCourseCount }} of {{ totalCourseCount }} courses graded</span>
              <span>{{ overallUnits }} units</span>
            </div>
          </router-link>
        </loading-container>

        <loading-container :is-loading="isFinanceLoading" v-slot="{ isLoading }">
          <div v-if="isLoading" class="surface-card flex h-full flex-col justify-between p-4" aria-hidden="true">
            <div class="flex items-start justify-between gap-3">
              <div class="space-y-2">
                <div class="h-4 w-36 animate-pulse rounded bg-zinc-200 dark:bg-primary-700"></div>
                <div class="h-8 w-32 animate-pulse rounded-lg bg-zinc-200 dark:bg-primary-700"></div>
              </div>
              <div class="h-9 w-9 animate-pulse rounded-lg bg-zinc-200 dark:bg-primary-700"></div>
            </div>
            <div class="mt-4 h-4 w-32 animate-pulse rounded bg-zinc-200 dark:bg-primary-700"></div>
          </div>
          <router-link
            v-else
            :to="{ name: 'finance' }"
            class="surface-card group flex h-full flex-col justify-between p-4 transition-colors hover:border-primary-300 hover:bg-zinc-50 dark:hover:border-primary-600 dark:hover:bg-primary-700">
            <div class="flex items-start justify-between gap-3">
              <div>
                <p class="text-sm font-semibold text-zinc-500 dark:text-primary-200">Outstanding balance</p>
                <p class="mt-1 text-3xl font-bold text-zinc-900 dark:text-white">{{ moneyFormatter.format(outstandingBalance) }}</p>
              </div>
              <div class="rounded-lg bg-warning-50 p-2 text-warning-600 dark:bg-warning-900 dark:text-warning-200">
                <icon-cash aria-hidden="true" class="h-5 w-5" />
              </div>
            </div>
            <p class="mt-4 text-sm text-zinc-500 dark:text-primary-200">
              {{ lastUpdated ? `Last payment ${lastUpdated}` : 'No payments recorded yet' }}
            </p>
          </router-link>
        </loading-container>
      </div>

      <div class="grid gap-4 lg:grid-cols-12">
        <div class="space-y-4 lg:col-span-7">
          <schedule-list />
        </div>

        <div class="space-y-4 lg:col-span-5">
          <payment-history :is-short="true" :is-recent="true" :has-link="true" :limit="3" />

          <section aria-labelledby="quick-links-heading" class="surface-card p-4">
            <h2 id="quick-links-heading" class="text-sm font-semibold uppercase tracking-wide text-zinc-500 dark:text-primary-200">
              Quick links
            </h2>
            <div class="mt-3 grid grid-cols-2 gap-2">
              <router-link
                v-for="link in quickLinks"
                :key="link.label"
                :to="link.to"
                class="flex min-h-[4.25rem] flex-col justify-between rounded-xl border border-zinc-200 p-3 text-sm font-semibold text-zinc-700 transition-colors hover:border-primary-300 hover:bg-primary-50 dark:border-primary-600 dark:text-primary-100 dark:hover:border-primary-500 dark:hover:bg-primary-700">
                <component :is="link.icon" aria-hidden="true" class="h-5 w-5 text-primary-500 dark:text-primary-200" />
                <span class="mt-2">{{ link.label }}</span>
              </router-link>
            </div>
            <button
              type="button"
              class="mt-2 flex min-h-[2.75rem] w-full items-center justify-between rounded-xl border border-zinc-200 px-3 text-sm font-semibold text-zinc-700 transition-colors hover:border-primary-300 hover:bg-primary-50 dark:border-primary-600 dark:text-primary-100 dark:hover:border-primary-500 dark:hover:bg-primary-700"
              @click="isResourcesModalOpen = true">
              <span class="flex items-center gap-2">
                <icon-bookmark aria-hidden="true" class="h-5 w-5 text-primary-500 dark:text-primary-200" />
                Resources and external links
              </span>
              <icon-arrow aria-hidden="true" class="h-4 w-4" />
            </button>
          </section>
        </div>
      </div>
    </div>

    <modal-window v-model:open="isResourcesModalOpen" title="Resources">
      <p class="pb-3 pt-4 text-sm text-zinc-600 dark:text-primary-200">
        These links open in a new tab.
      </p>
      <div class="flex flex-col gap-1 pb-4">
        <a
          v-for="link in externalLinks"
          :key="link.label"
          :href="link.href"
          target="_blank"
          rel="noreferrer"
          class="flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-medium hover:bg-zinc-100 dark:hover:bg-primary-700">
          <component :is="link.icon" aria-hidden="true" class="h-5 w-5 text-primary-500 dark:text-primary-200" />
          <span>{{ link.label }}</span>
          <icon-external aria-hidden="true" class="ml-auto h-4 w-4 text-zinc-400" />
        </a>
        <div v-if="resourceLinks?.length" class="my-2 border-t dark:border-primary-600"></div>
        <a
          v-for="link in resourceLinks"
          :key="link.label"
          :href="link.href"
          target="_blank"
          rel="noreferrer"
          class="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium hover:bg-zinc-100 dark:hover:bg-primary-700">
          <img v-if="link.iconUrl" :src="link.iconUrl" class="h-7 w-7 rounded object-contain" :alt="''" />
          <span>{{ link.label }}</span>
          <icon-external aria-hidden="true" class="ml-auto h-4 w-4 text-zinc-400" />
        </a>
        <empty-state
          v-if="!isRLinksLoading && (!resourceLinks || resourceLinks.length === 0)"
          title="No extra resources"
          description="No additional resource links are available right now."
          :icon="IconBookmark" />
      </div>
    </modal-window>
  </dashboard-scaffold>
</template>

<script lang="ts" setup>
import { computed, inject, ref } from 'vue';
import type { Component } from 'vue';
import { useClearanceQuery } from '../stores/clearanceStore';
import { useAcademicRecordsQuery } from '../stores/academicRecordStore';
import { useFinancialRecordQuery } from '../stores/financialStore';
import { currentSemesterIdKey, useResourceLinkQuery, useStudentQuery } from '../stores/studentStore';
import { formatDatetime, getPeriod, now, useLoadingFactory, pesoFormatter as moneyFormatter } from '../utils';

import DashboardScaffold from '../components/ui/DashboardScaffold.vue';
import LoadingContainer from '../components/ui/LoadingContainer.vue';
import Skeleton from '../components/ui/Skeleton.vue';
import Badge from '../components/ui/Badge.vue';
import EmptyState from '../components/ui/EmptyState.vue';
import ModalWindow from '../components/ui/ModalWindow.vue';
import SemesterSelector from '../components/ui/SemesterSelector.vue';
import ScheduleList from '../components/Schedule/ScheduleList.vue';
import PaymentHistory from '../components/Finance/PaymentHistory.vue';

import IconArrow from '~icons/ion/arrow-forward-outline';
import IconCheck from '~icons/ion/checkmark-circle-outline';
import IconChart from '~icons/ion/stats-chart-outline';
import IconCash from '~icons/ion/cash-outline';
import IconCalendar from '~icons/ion/calendar-outline';
import IconReceipt from '~icons/ion/receipt-outline';
import IconBookmark from '~icons/ion/bookmarks-outline';
import IconExternal from '~icons/ion/open-outline';
import IconBook from '~icons/fluent/book-24-regular';
import IconMail from '~icons/ion/mail-open-outline';
import IconClassroom from '~icons/custom/google-classroom';
import IconWarning from '~icons/ion/alert-circle-outline';
import IconCashWarning from '~icons/ion/wallet-outline';
import IconGradeWarning from '~icons/ion/school-outline';
import IconSun from '~icons/ion/sunny-outline';
import IconMoon from '~icons/ion/moon-outline';

const isResourcesModalOpen = ref(false);
const currentSemesterId = inject(currentSemesterIdKey);

const { isLoading: isStudentLoading, normalizedFirstName: studentFirstName } = useStudentQuery();
const { data: resourceLinks, ...rLinksQuery } = useResourceLinkQuery();
const { isCleared, remainingNotCleared, isLoading: isClearanceLoading } = useClearanceQuery(currentSemesterId!);
const {
  isLoading: isAcademicLoading,
  reportData,
  overallAverage,
  overallUnits,
  isIncomplete
} = useAcademicRecordsQuery(currentSemesterId!);
const {
  isLoading: isFinanceLoading,
  query: { data: financeData },
  lastUpdated
} = useFinancialRecordQuery(currentSemesterId!);

const isRLinksLoading = useLoadingFactory(rLinksQuery);
const isAttentionLoading = computed(() =>
  isClearanceLoading.value || isAcademicLoading.value || isFinanceLoading.value
);
const totalCourseCount = computed(() => reportData.value?.report.courses.length ?? 0);
const gradedCourseCount = computed(() => reportData.value?.report.courses.filter(course =>
  typeof course.overallGrade === 'number' && course.overallGrade > 40
).length ?? 0);
const gradedPercent = computed(() => totalCourseCount.value === 0
  ? 0
  : Math.round((gradedCourseCount.value / totalCourseCount.value) * 100)
);
const outstandingBalance = computed(() => {
  if (isFinanceLoading.value) return 0;
  return financeData.value?.monthlyDues.reduce((total, due) => total + due.balance, 0) ?? 0;
});

type Alert = {
  title: string
  description: string
  badge: string
  action: string
  to: { name: string }
  theme: 'danger' | 'warning' | 'info'
  icon: Component
  iconBg: string
  border: string
};

const alerts = computed<Alert[]>(() => {
  const items: Alert[] = [];

  if (!isClearanceLoading.value && !isCleared.value && remainingNotCleared.value > 0) {
    items.push({
      title: `${remainingNotCleared.value} ${remainingNotCleared.value === 1 ? 'requirement' : 'requirements'} not complied`,
      description: 'Complete your clearance requirements to get your permit.',
      badge: 'Clearance',
      action: 'View requirements',
      to: { name: 'clearance' },
      theme: 'danger',
      icon: IconWarning,
      iconBg: 'bg-danger-50 text-danger-600 dark:bg-danger-900 dark:text-danger-200',
      border: 'border-danger-200 dark:border-danger-700'
    });
  }

  if (!isFinanceLoading.value && outstandingBalance.value > 0) {
    items.push({
      title: `${moneyFormatter.format(outstandingBalance.value)} outstanding`,
      description: 'Review your monthly dues and recent payments.',
      badge: 'Finance',
      action: 'View balance',
      to: { name: 'finance' },
      theme: 'warning',
      icon: IconCashWarning,
      iconBg: 'bg-warning-50 text-warning-600 dark:bg-warning-900 dark:text-warning-200',
      border: 'border-warning-200 dark:border-warning-700'
    });
  }

  if (!isAcademicLoading.value && isIncomplete.value) {
    items.push({
      title: 'Some final grades are still pending',
      description: 'Your GWA is partial until all courses have final grades.',
      badge: 'Grades',
      action: 'View grades',
      to: { name: 'reports' },
      theme: 'info',
      icon: IconGradeWarning,
      iconBg: 'bg-info-50 text-info-600 dark:bg-info-900 dark:text-info-200',
      border: 'border-info-200 dark:border-info-700'
    });
  }

  return items;
});

const quickLinks = [
  { label: 'Finance', to: { name: 'finance' }, icon: IconCash },
  { label: 'Schedule', to: { name: 'schedule' }, icon: IconCalendar },
  { label: 'Grades', to: { name: 'reports' }, icon: IconChart },
  { label: 'Clearance', to: { name: 'clearance' }, icon: IconReceipt }
];

const externalLinks = [
  { label: 'Student Handbook', href: 'https://drive.google.com/file/d/1fzvEd1Y4SJK5CZyqWNMJbq-8tS_94-ba/view', icon: IconBook },
  { label: 'UIC E-mail', href: 'https://mail.google.com', icon: IconMail },
  { label: 'Google Classroom', href: 'https://classroom.google.com', icon: IconClassroom }
];

const currentPeriod = computed(() => getPeriod(formatDatetime(now, 'hh:mm aa')));
const periodIcon = computed(() => currentPeriod.value === 'evening' ? IconMoon : IconSun);
const welcomeGreeting = computed(() => `Good ${currentPeriod.value}`);
const todayDate = computed(() => formatDatetime(now, "'Today is' iiii, MMMM d, yyyy"));
const heroTone = computed(() => currentPeriod.value === 'evening'
  ? 'from-sky-50 to-white dark:from-sky-900/40 dark:to-primary-800'
  : currentPeriod.value === 'afternoon'
    ? 'from-orange-50 to-white dark:from-orange-900/30 dark:to-primary-800'
    : 'from-amber-50 to-white dark:from-amber-900/30 dark:to-primary-800');
const iconTone = computed(() => currentPeriod.value === 'evening'
  ? 'text-sky-500'
  : currentPeriod.value === 'afternoon'
    ? 'text-orange-500'
    : 'text-amber-500');
</script>
