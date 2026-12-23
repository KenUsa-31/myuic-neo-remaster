<template>
  <loading-container :is-loading="isLoading" v-slot="{ isLoading }">
    <box :title="!isRecent ? 'Payment History' : 'Recent Payments'">
      <template v-if="paymentHistory.length !== 0">
        <div class="flex flex-col divide-y dark:divide-primary-600" :class="{ 'pb-1': hasLink }">
          <div
            v-for="(entry, i) in paymentHistory"
            :key="'paymentHistory_' + i">
            <button
              type="button"
              @click="() => selectedIdx = i"
              :class="{ 'hover:bg-zinc-50 dark:hover:bg-primary-700': !isLoading }"
              class="flex w-full items-center justify-between gap-3 rounded-lg px-2 py-3 text-left transition-colors">
              <div class="min-w-0">
                <skeleton :delay="i * 250" :custom-class="isShort ? 'h-3.5 w-24 bg-zinc-200' : 'h-4 w-20 bg-zinc-200'">
                  <p class="font-semibold text-success-700 dark:text-success-300">{{ formattedAmount(entry) }}</p>
                </skeleton>
                <skeleton :delay="i * 250" v-if="!isShort" custom-class="mt-1 h-3.5 w-24 bg-zinc-200">
                  <p class="mt-0.5 text-sm text-zinc-500 dark:text-primary-200">{{ entry.cashier }}</p>
                </skeleton>
              </div>
              <div :class="[isLoading ? 'flex flex-col items-end space-y-2' : 'text-right']">
                <skeleton :delay="i * 250" :custom-class="isShort ? 'h-3.5 w-16 bg-zinc-200' : 'h-4 w-16 bg-zinc-200'">
                  <span class="block text-sm text-zinc-600 dark:text-primary-200">
                    {{ isShort ? formattedPaidAt(entry) : humanizedPaidAt(entry) }}
                  </span>
                </skeleton>
                <skeleton :delay="i * 250" v-if="!isShort" custom-class="h-3.5 w-10 bg-zinc-200">
                  <span class="mt-0.5 block text-sm">{{ paymentOr(entry) }}</span>
                </skeleton>
              </div>
            </button>
          </div>
        </div>
        <skeleton v-if="hasLink" custom-class="mt-2 h-4 w-26 bg-primary-400">
          <router-link
            :to="{ name: 'finance' }"
            class="inline-flex items-center gap-1 rounded-md text-sm font-semibold text-primary-600 hover:underline dark:text-primary-200">
            See full list
            <span aria-hidden="true">→</span>
          </router-link>
        </skeleton>
      </template>

      <empty-state
        v-else
        :icon="IconReceipt"
        title="No payments yet"
        description="Payments recorded by the cashier will appear here." />
    </box>

    <modal-window
      v-if="selectedIdx !== -1"
      open
      :key="'selectedPaymentHistory_' + selectedIdx"
      @update:open="() => selectedIdx = -1"
      content-class="px-6 py-4"
      title="Payment Details">
      <div v-if="!isLoading" class="flex flex-col divide-y dark:divide-primary-600">
        <div class="pb-4 pt-2 text-center">
          <skeleton custom-class="mx-auto mb-2 h-4 w-16 bg-zinc-200">
            <p class="text-sm text-zinc-500 dark:text-primary-200">Amount paid</p>
          </skeleton>
          <skeleton custom-class="mx-auto h-3.5 w-8 bg-zinc-200">
            <p class="mt-1 text-3xl font-bold text-success-700 dark:text-success-300">{{ formattedAmount(selected) }}</p>
          </skeleton>
        </div>
        <dl class="flex flex-col divide-y dark:divide-primary-600">
          <div class="flex justify-between gap-5 py-3">
            <dt class="text-zinc-500 dark:text-primary-200">OR number</dt>
            <dd class="font-semibold">{{ paymentOr(selected) }}</dd>
          </div>
          <div class="flex justify-between gap-5 py-3">
            <dt class="text-zinc-500 dark:text-primary-200">Cashier</dt>
            <dd class="font-semibold">{{ selected.cashier }}</dd>
          </div>
          <div class="flex justify-between gap-5 py-3">
            <dt class="text-zinc-500 dark:text-primary-200">Date paid</dt>
            <dd class="font-semibold">{{ humanizedPaidAt(selected) }}</dd>
          </div>
        </dl>
      </div>
    </modal-window>
  </loading-container>
</template>

<script lang="ts" setup>
import { useFinancialRecordQuery } from '../../stores/financialStore';
import Skeleton from '../ui/Skeleton.vue';
import Box from '../ui/Box.vue';
import LoadingContainer from '../ui/LoadingContainer.vue';
import ModalWindow from '../ui/ModalWindow.vue';
import EmptyState from '../ui/EmptyState.vue';
import IconReceipt from '~icons/ion/receipt-outline';
import { inject, ref, computed } from 'vue';
import { currentSemesterIdKey } from '../../stores/studentStore';

const { isRecent, limit } = defineProps({
  isRecent: {
    type: Boolean,
    default: false
  },
  isShort: {
    type: Boolean,
    default: false
  },
  hasLink: {
    type: Boolean,
    default: false
  },
  limit: {
    type: Number
  }
});

const currentSemesterId = inject(currentSemesterIdKey);
const { isLoading, humanizedPaidAt, paymentOr, formattedAmount, formattedPaidAt, getPaymentHistory } = useFinancialRecordQuery(currentSemesterId!);
const effectiveLimit = isRecent && limit === undefined ? 3 : limit;
const paymentHistory = getPaymentHistory(effectiveLimit);
const selectedIdx = ref(-1);
const selected = computed(() => paymentHistory.value[selectedIdx.value]);
</script>
