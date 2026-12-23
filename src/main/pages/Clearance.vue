<template>
  <dashboard-scaffold :subtitle="currentSemester.label" container-class="page-container space-y-6 pb-28 pt-4 md:pb-10">
    <loading-container :is-loading="isLoading" v-slot="{ isLoading }">
      <section
        :class="[
          isCleared
            ? 'border-success-200 bg-success-50 dark:border-success-700 dark:bg-success-900'
            : 'border-danger-200 bg-danger-50 dark:border-danger-700 dark:bg-danger-900'
        ]"
        class="rounded-2xl border p-5 md:p-6">
        <div class="flex flex-col gap-4 sm:flex-row sm:items-center">
          <clearance-status-icon
            :status="isLoading ? 'unknown' : isCleared ? 'cleared' : 'not_cleared'"
            :class="{ 'animate-pulse': isLoading }"
            class="h-16 w-16 flex-shrink-0" />

          <div class="min-w-0 flex-1">
            <h2 class="text-2xl font-bold text-zinc-900 dark:text-white md:text-3xl">
              {{ isCleared ? "You're cleared" : "You're not cleared yet" }}, {{ studentFirstName }}
            </h2>
            <p class="mt-1 text-sm text-zinc-600 dark:text-primary-100 md:text-base">
              {{
                isCleared
                  ? 'All requirements for this semester have been met.'
                  : 'Complete the outstanding requirements before you proceed.'
              }}
            </p>
          </div>

          <Button
            v-if="!isLoading && isCleared"
            theme="primary"
            :icon="IconPrint"
            @click="printPdf"
            text="Print permit"
            class="flex-shrink-0" />
        </div>
      </section>

      <section aria-labelledby="requirements-heading">
        <div class="mb-3 flex flex-wrap items-end justify-between gap-2">
          <div>
            <h2 id="requirements-heading" class="text-lg font-bold text-zinc-900 dark:text-white">Requirements</h2>
            <p class="text-sm text-zinc-500 dark:text-primary-200">Select a category to view its individual requirements.</p>
          </div>
          <badge v-if="!isLoading && data && totalRequirements > 0" :theme="isCleared ? 'success' : 'warning'">
            {{ clearedRequirements }} of {{ totalRequirements }} cleared
          </badge>
        </div>

        <div v-if="isLoading" class="grid gap-3 sm:grid-cols-2">
          <div v-for="i in 4" :key="'clearance_skeleton_' + i" class="surface-card p-4">
            <div class="h-10 w-10 animate-pulse rounded-full bg-zinc-200"></div>
            <div class="mt-5 h-4 w-32 animate-pulse rounded bg-zinc-200"></div>
            <div class="mt-2 h-3.5 w-24 animate-pulse rounded bg-zinc-200"></div>
          </div>
        </div>

        <div v-else-if="!data || data.items.length === 0" class="surface-card">
          <empty-state
            :icon="IconUnknown"
            title="No requirements found"
            description="There are no clearance requirements listed for this semester." />
        </div>

        <div v-else class="grid gap-3 sm:grid-cols-2">
          <button
            v-for="(clearanceItem, i) in data.items"
            :key="'item_' + i"
            type="button"
            @click="selectedClearanceItemIdx = i"
            class="surface-card flex flex-col items-start p-4 text-left transition-colors hover:border-primary-300 hover:bg-zinc-50 dark:hover:border-primary-600 dark:hover:bg-primary-700">
            <div class="flex w-full items-start justify-between gap-3">
              <clearance-status-icon
                :status="clearanceItem.status"
                class="h-10 w-10 flex-shrink-0" />
              <badge :theme="statusTheme(clearanceItem.status)">{{ statusText(clearanceItem.status) }}</badge>
            </div>

            <h3 class="mt-4 text-lg font-bold text-zinc-900 dark:text-white">{{ clearanceItem.label }}</h3>
            <p class="mt-0.5 text-sm text-zinc-500 dark:text-primary-200">
              {{ requirementSummary(clearanceItem) }}
            </p>
          </button>
        </div>
      </section>

      <modal-window
        open
        v-if="selectedClearanceItemIdx !== -1"
        @update:open="() => selectedClearanceItemIdx = -1"
        :key="'selectedClearanceItem_' + selectedClearanceItemIdx"
        :title="selectedClearanceItem?.label + ' Requirements'">
        <div v-if="isLoading" class="flex justify-center py-8">
          <loader class="h-13 w-13" />
        </div>

        <div v-else-if="selectedClearanceItem" class="flex flex-col divide-y dark:divide-primary-600">
          <div class="flex items-center justify-between gap-4 py-4">
            <span class="text-zinc-500 dark:text-primary-200">Category status</span>
            <badge :theme="statusTheme(selectedClearanceItem.status)">{{ statusText(selectedClearanceItem.status) }}</badge>
          </div>

          <empty-state
            v-if="selectedClearanceItem.requirements.length === 0"
            :icon="IconUnknown"
            title="No requirements found"
            description="This category has no individual requirements." />

          <ul v-else class="flex flex-col divide-y dark:divide-primary-600">
            <li
              v-for="(r, i) in selectedClearanceItem.requirements"
              :key="'requirement_' + i"
              class="flex items-start justify-between gap-4 py-3">
              <span class="min-w-0 text-sm text-zinc-700 dark:text-primary-100">{{ r.remarks }}</span>
              <span class="flex flex-shrink-0 items-center gap-2">
                <span class="text-sm font-semibold">{{ statusText(r.status) }}</span>
                <clearance-status-icon :status="r.status" class="h-5 w-5" />
              </span>
            </li>
          </ul>
        </div>
      </modal-window>
    </loading-container>
  </dashboard-scaffold>
</template>

<script lang="ts" setup>
import { ClearanceItem } from '@myuic-api/types';
import Button from '../components/ui/Button.vue';
import Badge from '../components/ui/Badge.vue';
import DashboardScaffold from '../components/ui/DashboardScaffold.vue';
import Loader from '../components/ui/Loader.vue';
import LoadingContainer from '../components/ui/LoadingContainer.vue';
import ModalWindow from '../components/ui/ModalWindow.vue';
import EmptyState from '../components/ui/EmptyState.vue';
import { currentSemesterIdKey, useAdditionalInfoQuery, useStudentQuery } from '../stores/studentStore';
import ClearanceStatusIcon from '../components/Clearance/ClearanceStatusIcon.vue';
import IconUnknown from '~icons/ion/help-circle-outline';
import IconPrint from '~icons/ion/print';
import { generateClearancePDF, useClearanceQuery } from '../stores/clearanceStore';
import { notify } from 'notiwind';
import { catchAndNotifyError } from '../utils';
import { computed, inject, ref } from 'vue';

const currentSemesterId = inject(currentSemesterIdKey);
const { hasSemesterId, currentSemester } = useAdditionalInfoQuery(currentSemesterId!);
const { query: { data }, isCleared, isLoading } = useClearanceQuery(currentSemesterId!);
const { normalizedFirstName: studentFirstName } = useStudentQuery();

const { data: fileUrl, isSuccess, refetch } = generateClearancePDF(currentSemesterId!);

const printPdf = async () => {
  if (!hasSemesterId) return;
  try {
    const { close } = notify({ type: 'info', text: 'Downloading PDF...' }, Infinity);
    await refetch();
    close();
    if (!isSuccess.value || !fileUrl.value) return;
    const pdfPreviewTab = window.open(fileUrl.value, '_blank');
    if (!pdfPreviewTab) {
      catchAndNotifyError(new Error('There was an error when opening the file.'));
      return;
    }
    pdfPreviewTab.focus();
  } catch (e) {
    catchAndNotifyError(e);
  }
};

const statusText = (status: 'cleared' | 'not_cleared' | 'unknown' | 'promisory') => {
  switch (status) {
    case 'cleared':
      return 'Cleared';
    case 'not_cleared':
      return 'Not cleared';
    case 'promisory':
      return 'Promissory';
    default:
      return 'Unknown';
  }
};

const statusTheme = (status: 'cleared' | 'not_cleared' | 'unknown' | 'promisory') => {
  if (status === 'cleared') return 'success';
  if (status === 'promisory') return 'info';
  if (status === 'not_cleared') return 'danger';
  return 'neutral';
};

const clearedRequirementsCount = (item: ClearanceItem) => {
  return item.requirements
    .filter(r => r.status === 'cleared' || r.status === 'promisory').length;
};

const requirementSummary = (item: ClearanceItem) => {
  if (item.requirements.length === 0) return 'No requirements';
  const cleared = clearedRequirementsCount(item);
  return cleared === 0
    ? `${item.requirements.length} ${item.requirements.length === 1 ? 'requirement' : 'requirements'}`
    : `${cleared} of ${item.requirements.length} cleared`;
};

const totalRequirements = computed(() =>
  data.value?.items.reduce((total, item) => total + item.requirements.length, 0) ?? 0
);
const clearedRequirements = computed(() =>
  data.value?.items.reduce((total, item) => total + clearedRequirementsCount(item), 0) ?? 0
);

const selectedClearanceItemIdx = ref(-1);
const selectedClearanceItem = computed(() =>
  selectedClearanceItemIdx.value === -1 ? undefined : data.value?.items[selectedClearanceItemIdx.value]
);
</script>
