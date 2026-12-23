<template>
  <dashboard-scaffold :subtitle="currentSemester.label" container-class="page-container space-y-4 pb-28 pt-4 md:pb-10">
    <template #actions>
      <Button @click="isPaymentModalOpen = true" :icon="IconPlus" text="New Payment" theme="primary" />
    </template>

    <new-payment-modal
      :open="isPaymentModalOpen"
      @update:open="onPaymentFormOpenUpdate"
      :key="'form_' + formKey" />

    <loading-container :is-loading="isLoading" v-slot="{ isLoading }">
      <div class="grid gap-4 lg:grid-cols-3">
        <div class="flex flex-col gap-4 lg:col-span-2">
          <section class="surface-card overflow-hidden">
            <div class="flex flex-col gap-3 border-b border-zinc-200 p-4 dark:border-primary-700 sm:flex-row sm:items-center sm:justify-between">
              <div role="tablist" aria-label="Dues grouping" class="grid w-full grid-cols-2 rounded-xl bg-zinc-100 p-1 dark:bg-primary-900 sm:w-56">
                <button
                  type="button"
                  role="tab"
                  :aria-selected="isQuarterly"
                  @click="isQuarterly = true"
                  :class="isQuarterly ? 'bg-white text-zinc-900 shadow-sm dark:bg-primary-700 dark:text-white' : 'text-zinc-600 hover:text-zinc-900 dark:text-primary-200 dark:hover:text-white'"
                  class="min-h-[2.25rem] rounded-lg px-3 text-sm font-semibold transition-colors">
                  Quarterly
                </button>
                <button
                  type="button"
                  role="tab"
                  :aria-selected="!isQuarterly"
                  @click="isQuarterly = false"
                  :class="!isQuarterly ? 'bg-white text-zinc-900 shadow-sm dark:bg-primary-700 dark:text-white' : 'text-zinc-600 hover:text-zinc-900 dark:text-primary-200 dark:hover:text-white'"
                  class="min-h-[2.25rem] rounded-lg px-3 text-sm font-semibold transition-colors">
                  Monthly
                </button>
              </div>

              <div v-if="duesLength !== 0" class="flex items-end justify-between gap-6 sm:justify-end">
                <div>
                  <p class="text-xs font-medium uppercase tracking-wide text-zinc-500 dark:text-primary-200">Paid</p>
                  <p class="text-lg font-bold text-success-700 dark:text-success-300">{{ paidTotal }}</p>
                </div>
                <div class="text-right">
                  <p class="text-xs font-medium uppercase tracking-wide text-zinc-500 dark:text-primary-200">Outstanding</p>
                  <p class="text-2xl font-bold text-zinc-900 dark:text-white">{{ moneyFormatter.format(outstandingTotal) }}</p>
                </div>
              </div>
            </div>

            <empty-state
              v-if="!isLoading && duesLength === 0"
              :icon="IconUnknown"
              title="No dues found"
              description="Either you are not enrolled yet or we could not fetch your dues for this semester." />

            <div v-else-if="isLoading" class="flex flex-col divide-y dark:divide-primary-700">
              <div v-for="i in 3" :key="'due_skeleton_' + i" class="flex items-center gap-3 px-4 py-4">
                <div class="h-10 w-10 flex-shrink-0 animate-pulse rounded-full bg-zinc-200 dark:bg-primary-700"></div>
                <div class="flex-1 space-y-2">
                  <div class="h-4 w-28 animate-pulse rounded bg-zinc-200 dark:bg-primary-700"></div>
                  <div class="h-2 w-full animate-pulse rounded-full bg-zinc-100 dark:bg-primary-700"></div>
                </div>
                <div class="h-4 w-20 animate-pulse rounded bg-zinc-200 dark:bg-primary-700"></div>
              </div>
            </div>

            <div v-else class="flex flex-col divide-y dark:divide-primary-700">
              <button
                type="button"
                :key="'monthlyDue_' + i"
                v-for="(mDue, mDueLabel, i) in duesList"
                @click="() => selectedDueIdx = mDueLabel"
                class="flex w-full items-center gap-3 px-4 py-3.5 text-left transition-colors hover:bg-zinc-50 disabled:pointer-events-none dark:hover:bg-primary-700">
                <skeleton :delay="(i + 1) * 250" custom-class="h-10 w-10 flex-shrink-0 rounded-full bg-zinc-200">
                  <div
                    :class="mDue.status === 'Paid'
                      ? 'bg-success-50 text-success-600 dark:bg-success-900 dark:text-success-200'
                      : mDue.status === 'Partially Paid'
                        ? 'bg-warning-50 text-warning-600 dark:bg-warning-900 dark:text-warning-200'
                        : 'bg-zinc-100 text-zinc-500 dark:bg-primary-700 dark:text-primary-200'"
                    class="flex h-10 w-10 items-center justify-center rounded-full">
                    <component
                      :is="mDue.status === 'Paid' || mDue.status === 'Partially Paid' ? IconPaid : IconPending"
                      aria-hidden="true"
                      class="h-5 w-5" />
                  </div>
                </skeleton>

                <div class="min-w-0 flex-1">
                  <skeleton :delay="(i + 1) * 250" custom-class="mb-2 h-4 w-28">
                    <div class="flex flex-wrap items-center gap-2">
                      <h2 class="font-semibold text-zinc-900 dark:text-white">{{ mDueLabel }}</h2>
                      <badge :theme="mDue.status === 'Paid' ? 'success' : mDue.status === 'Partially Paid' ? 'warning' : 'neutral'" size="sm">
                        {{ mDue.status.length ? mDue.status : 'Pending' }}
                      </badge>
                    </div>
                  </skeleton>
                  <skeleton :delay="(i + 1) * 250" custom-class="mt-2 h-2 w-full rounded-full bg-zinc-200">
                    <progress class="due-progress" :value="((mDue.amount - mDue.balance) / mDue.amount) * 100" max="100"></progress>
                  </skeleton>
                </div>

                <div class="flex-shrink-0 text-right">
                  <skeleton :delay="(i + 1) * 250" custom-class="h-4 w-24 rounded-full">
                    <p class="text-sm font-semibold text-zinc-900 dark:text-white">{{ moneyFormatter.format(mDue.amount - mDue.balance) }}</p>
                  </skeleton>
                  <p class="mt-0.5 text-xs text-zinc-500 dark:text-primary-200">
                    of {{ moneyFormatter.format(mDue.amount) }}
                  </p>
                </div>
              </button>
            </div>
          </section>

          <section class="surface-card overflow-hidden">
            <empty-state
              v-if="!isLoading && Object.keys(data?.assessments ?? {}).length === 0"
              :icon="IconUnknown"
              title="No assessment found"
              description="Either you are not enrolled yet or we could not fetch your assessment for this semester." />

            <template v-else>
              <div class="flex items-start justify-between gap-4 border-b border-zinc-200 p-4 dark:border-primary-700">
                <div>
                  <h2 class="text-sm font-semibold uppercase tracking-wide text-zinc-500 dark:text-primary-200">Assessment</h2>
                  <p class="mt-0.5 text-sm text-zinc-500 dark:text-primary-200">Estimated fees for this semester</p>
                </div>
                <div class="text-right">
                  <p class="text-xs font-medium uppercase tracking-wide text-zinc-500 dark:text-primary-200">Total</p>
                  <skeleton custom-class="mt-1 h-8 w-32 rounded-lg bg-zinc-200">
                    <p class="text-2xl font-bold text-zinc-900 dark:text-white">{{ assessmentTotal }}</p>
                  </skeleton>
                </div>
              </div>

              <div v-if="!isLoading" class="flex flex-col divide-y divide-zinc-100 px-4 dark:divide-primary-700">
                <empty-state
                  v-if="breakdownKeys.length === 0"
                  :icon="IconUnknown"
                  title="No breakdown found" />

                <div :key="'breakdown_' + bKey" v-for="(bKey, bi) in breakdownKeys" class="py-4">
                  <div class="flex items-center justify-between gap-4">
                    <h3 class="text-sm font-semibold text-zinc-700 dark:text-primary-100">{{ breakdownLabels[bi] }}</h3>
                    <p class="text-sm font-semibold text-zinc-900 dark:text-white">
                      {{ moneyFormatter.format(getBreakdownSubtotal(data!.assessments[bKey])) }}
                    </p>
                  </div>
                  <dl class="mt-2 space-y-1.5">
                    <div
                      :key="'entry_' + ai + '_' + bKey"
                      v-for="(aEntry, ai) in data!.assessments[bKey]"
                      class="flex justify-between gap-4 text-sm">
                      <dt class="text-zinc-500 dark:text-primary-200">{{ aEntry.description }}</dt>
                      <dd class="flex-shrink-0 text-zinc-700 dark:text-primary-100">{{ moneyFormatter.format(aEntry.amount) }}</dd>
                    </div>
                  </dl>
                </div>
              </div>

              <div v-else class="space-y-4 p-4">
                <div v-for="i in 3" :key="'assessment_skeleton_' + i" class="space-y-2">
                  <skeleton custom-class="h-4 w-32 bg-zinc-200" />
                  <skeleton :delay="i * 150" custom-class="h-3.5 w-full bg-zinc-200" />
                </div>
              </div>
            </template>
          </section>
        </div>

        <aside class="flex flex-col gap-4">
          <account-balance-widget />
          <payment-history />
        </aside>
      </div>

      <modal-window
        open
        v-if="selectedDueIdx !== null"
        :key="'selectedDue_' + selectedDueIdx"
        @update:open="() => selectedDueIdx = null"
        :title="isLoading ? 'Loading...' : (selectedDueIdx ?? 'Loading...').toString()">
        <div v-if="isLoading" class="flex flex-col items-center justify-center py-12">
          <loader class="h-12 w-12" />
        </div>
        <div v-else-if="selectedDue" class="flex flex-col divide-y dark:divide-primary-600">
          <div class="grid grid-cols-2 gap-3 py-4 text-center">
            <div>
              <p class="text-sm text-zinc-500 dark:text-primary-200">Amount</p>
              <p class="mt-1 text-2xl font-bold sm:text-3xl">{{ moneyFormatter.format(selectedDue.amount) }}</p>
            </div>
            <div>
              <p class="text-sm text-zinc-500 dark:text-primary-200">Balance</p>
              <p class="mt-1 text-2xl font-bold sm:text-3xl">{{ moneyFormatter.format(selectedDue.balance) }}</p>
            </div>
          </div>
          <dl class="flex flex-col divide-y dark:divide-primary-600">
            <div class="flex items-center justify-between gap-4 py-3">
              <dt class="text-zinc-500 dark:text-primary-200">Status</dt>
              <dd>
                <badge :theme="selectedDue.status === 'Paid' ? 'success' : selectedDue.status === 'Partially Paid' ? 'warning' : 'neutral'">
                  {{ selectedDue.status.length ? selectedDue.status : 'Pending' }}
                </badge>
              </dd>
            </div>
            <div v-if="selectedDue.remarks.length" class="flex justify-between gap-4 py-3">
              <dt class="text-zinc-500 dark:text-primary-200">Remarks</dt>
              <dd class="text-right font-semibold">{{ selectedDue.remarks }}</dd>
            </div>
          </dl>
        </div>
      </modal-window>
    </loading-container>
  </dashboard-scaffold>
</template>

<script lang="ts" setup>
import DashboardScaffold from '../components/ui/DashboardScaffold.vue';
import NewPaymentModal from '../components/Finance/NewPaymentModal.vue';
import LoadingContainer from '../components/ui/LoadingContainer.vue';
import ModalWindow from '../components/ui/ModalWindow.vue';
import Skeleton from '../components/ui/Skeleton.vue';
import Badge from '../components/ui/Badge.vue';
import AccountBalanceWidget from '../components/Finance/AccountBalanceWidget.vue';
import IconPlus from '~icons/ion/plus';
import IconPaid from '~icons/ion/checkmark-circle';
import IconPending from '~icons/ion/ios-circle-outline';
import IconUnknown from '~icons/ion/help-circle-outline';
import Loader from '../components/ui/Loader.vue';
import Button from '../components/ui/Button.vue';
import { computed, ComputedRef, inject, Ref, ref } from 'vue';
import PaymentHistory from '../components/Finance/PaymentHistory.vue';
import { getBreakdownSubtotal, useFinancialRecordQuery } from '../stores/financialStore';
import { pesoFormatter as moneyFormatter } from '../utils';
import { currentSemesterIdKey, useAdditionalInfoQuery } from '../stores/studentStore';
import { PaymentDue } from '@myuic-api/types';
import EmptyState from '../components/ui/EmptyState.vue';

const isQuarterly = ref(true);
const currentSemesterId = inject(currentSemesterIdKey);
const { currentSemester } = useAdditionalInfoQuery(currentSemesterId);
const { query: { data }, isLoading, paidTotal, assessmentTotal } = useFinancialRecordQuery(currentSemesterId!);

const monthlyDues = computed(() => {
  return data.value?.monthlyDues.map(due => {
    return {
      ...due,
      status: due.balance === 0
        ? 'Paid' : due.balance !== due.amount
        ? 'Partially Paid' : due.status
    }
  }) ?? [];
});

const duesList: ComputedRef<Record<string, PaymentDue>> = computed(() => {
  if (!data.value || data.value.monthlyDues.length === 0 || isLoading.value) {
    return {};
  }

  if (isQuarterly.value) {
    const prelims = monthlyDues.value.slice(0, 3).reduce((prev, curr) => {
      return {
        ...prev,
        status: inferStatus(prev, curr),
        amount: prev.amount + curr.amount,
        balance: prev.balance + curr.balance,
      }
    });

    const midterms = monthlyDues.value[3];
    const finals = monthlyDues.value[4];

    return {
      'Prelims': prelims,
      'Midterms': midterms,
      'Finals': finals
    }
  }

  return monthlyDues.value.reduce<Record<string, PaymentDue>>((p, v) => {
    p[`Month ${v.month}`] = v;
    return p;
  }, {});
});
const duesLength = computed(() => Object.keys(duesList.value).length);
const outstandingTotal = computed(() => monthlyDues.value.reduce((total, due) => total + due.balance, 0));
const formKey = ref(0);
const breakdownKeys = computed(() => {
  const keys = ['tuition', 'misc', 'others', 'receivables'];
  if (isLoading.value || !data.value) return keys;
  return keys.filter(k => data.value.assessments[k].length !== 0);
});
const breakdownLabels = computed(() => ['Tuition', 'Miscellaneous', 'Other Fees', 'Receivables']);
const selectedDueIdx: Ref<number | string | null> = ref(null);
const selectedDue = computed(() => duesList.value[selectedDueIdx.value ?? '-1']);
const isPaymentModalOpen = ref(false);

function inferStatus(prev: PaymentDue, curr: PaymentDue) {
  const totalBalance = prev.balance + curr.balance;
  if (totalBalance === 0) {
    return 'Paid';
  } else if ((prev.status === 'Paid' && curr.status !== 'Paid') || (prev.status !== 'Paid' && curr.status !== 'Pending')) {
    return 'Partially Paid'
  }
  return prev.status
}

function onPaymentFormOpenUpdate(isOpen: boolean) {
  isPaymentModalOpen.value = isOpen;
  if (!isPaymentModalOpen.value) {
    formKey.value++;
  }
}
</script>

<style lang="postcss" scoped>
progress.due-progress {
  @apply h-2 w-full overflow-hidden rounded-full border-0 bg-zinc-100 dark:bg-primary-900;
}

progress.due-progress::-webkit-progress-bar {
  @apply rounded-full bg-zinc-100 dark:bg-primary-900;
}

progress.due-progress::-webkit-progress-value {
  @apply rounded-full bg-primary-500;
}

progress.due-progress[value="100"]::-webkit-progress-value {
  @apply bg-success-500;
}
</style>
