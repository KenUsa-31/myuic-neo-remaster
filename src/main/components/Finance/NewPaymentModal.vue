<template>
  <modal-window :ref="(modalWindow as any)" content-class="max-h-[93vh] space-y-3 overflow-y-auto px-5 pb-4 pt-5" title="New Payment">
    <loading-container :isLoading="formState == 'processing'" v-slot="{ isLoading }">
      <div v-if="isLoading" class="flex justify-center py-8">
        <loader class="h-13 w-13" />
      </div>

      <template v-else>
        <template v-if="formState == 'success' || formState == 'failed'">
          <div class="flex flex-col items-center px-2 pb-6 pt-4 text-center">
            <component
              :is="formState == 'success' ? IconCheckmarkCircleOutline : IconCloseCircleOutline"
              :class="[formState == 'success' ? 'text-success-500' : 'text-danger-500']"
              class="mb-3 h-16 w-16" />

            <h2 class="mb-1 text-2xl font-bold text-zinc-900 dark:text-white">{{ formState == 'success' ? 'Success!' : 'Something went wrong.' }}</h2>
            <p class="text-sm text-zinc-500 dark:text-primary-200">{{ formState == 'success' ? 'Payment details were submitted. You will be notified shortly.' : 'There was an issue while submitting. Please try again.' }}</p>
          </div>
        </template>

        <template v-else-if="formState == 'none'">
          <notification-container
            type="info"
            text="Not functional at this moment. For demonstration purposes only."
            />
          <notification-container type="warning">
            <ol class="list-decimal pl-2">
              <li>Your submission is still subject for review and verification.</li>
              <li>Only upon verification shall your payment be processed and entered into the school information system.</li>
              <li>You certify that your submitted documents online are authentic.</li>
            </ol>
          </notification-container>
          <form @submit="(e) => submitForm(e as SubmitEvent)" ref="newPaymentForm" class="flex flex-col gap-5 py-2">
            <div class="form-control">
              <label for="purpose">Purpose</label>
              <textarea
                type="text"
                name="purpose"
                id="purpose"
                required />
            </div>
            <div class="form-control">
              <label for="amount_paid">Amount Paid</label>
              <input
                type="text"
                placeholder="etc. 10000 for P10,000"
                name="amount_paid"
                id="amount_paid"
                required />
            </div>
            <radio-group class="form-control" v-model="miscData.paymentMethod">
              <radio-group-label class="text-sm font-medium text-zinc-700 dark:text-primary-100">Payment Method</radio-group-label>

              <div class="flex flex-wrap -mx-1">
                <radio-group-option
                  class="w-1/2 md:w-1/3 p-1"
                  :key="`payment_center_${pci}`"
                  v-for="(pc, pci) in paymentCenters"
                  :value="pc"
                  v-slot="{ checked }">
                  <div
                    :class="[checked
                      ? 'border-primary-500 bg-primary-50 dark:border-primary-400 dark:bg-primary-700'
                      : 'border-zinc-200 hover:border-primary-300 dark:border-primary-600']"
                    class="flex cursor-pointer flex-row items-center justify-center rounded-xl border px-2 py-3 transition-colors md:flex-col">
                    <component
                      :is="pc.icon"
                      class="text-xl mr-2 md:mr-0 md:text-3xl md:mb-2 md:mt-1"
                      :class="{ 'text-primary-600': checked }" />
                    <span class="text-center font-semibold text-sm block">{{ pc.name }}</span>
                  </div>
                </radio-group-option>
              </div>
            </radio-group>
            <div class="form-control">
              <!-- TODO: Change this depending on the payment method -->
              <label for="receipt_number">Payment Slip / Receipt Number</label>
              <input
                type="text"
                name="receipt_number"
                id="receipt_number" required />
            </div>
            <div class="form-control">
              <label for="file_proof_of_payment">Proof of Payment</label>
              <input
                type="file"
                name="file_proof_of_payment"
                id="file_proof_of_payment"
                accept=".zip,.rar,.7zip, .pdf, image/*"
                capture="user">
            </div>
            <!-- Hidden stuff that should be automatically filled out -->
            <input type="hidden" name="student_id" :value="student?.number" />
            <input type="hidden" name="first_name" :value="student?.firstName" />
            <input type="hidden" name="middle_name" :value="student?.middleName" />
            <input type="hidden" name="last_name" :value="student?.lastName" />
            <input type="hidden" name="email" :value="student?.email" />
            <input type="hidden" name="contact_number" :value="student?.contactNumber" />
            <input type="hidden" name="department" :value="higherEducationDepartmentId" />
            <input type="hidden" name="payment_center" :value="miscData.paymentMethod" />
            <div class="pt-2">
              <p class="text-xs leading-relaxed text-zinc-500 dark:text-primary-200">
                By clicking "Submit", I acknowledge that I have read, understood, and agreed to the terms and conditions for the processing of my payment.
              </p>
            </div>
          </form>
        </template>

      </template>
    </loading-container>

    <template #footer>
      <div class="flex justify-end">
        <Button theme="primary" v-if="formState === 'none'" @click="triggerSubmitForm" class="ml-auto px-6" text="Submit" />
        <Button theme="primary" v-else-if="formState !== 'processing'" @click="modalWindow?.$emit('update:open', false)" class="ml-auto px-6" text="Close" />
      </div>
    </template>
  </modal-window>
</template>

<script lang="ts" setup>
import { useStudentQuery } from '../../stores/studentStore'
import Loader from '../ui/Loader.vue';
import LoadingContainer from '../ui/LoadingContainer.vue';
import ModalWindow from '../ui/ModalWindow.vue';
import IconCheckmarkCircleOutline from '~icons/ion/ios-checkmark-circle-outline';
import IconCloseCircleOutline from '~icons/ion/ios-close-circle-outline';
import NotificationContainer from '../ui/NotificationContainer.vue';
import Button from '../ui/Button.vue';
import { RadioGroup, RadioGroupLabel, RadioGroupOption } from '@headlessui/vue';
import { FunctionalComponent, reactive, ref, SVGAttributes } from 'vue';

// Payment Center Logo Icons
import IconAUB from '~icons/payment-center-logos/aub';
import IconBDO from '~icons/payment-center-logos/bdo';
import IconCebuana from '~icons/payment-center-logos/cebuana';
import IconGcash from '~icons/payment-center-logos/gcash';
import IconMetrobank from '~icons/payment-center-logos/metrobank';
import IconML from '~icons/payment-center-logos/ml';
import IconPaymaya from '~icons/payment-center-logos/paymaya';
import IconRD from '~icons/payment-center-logos/rd';
import IconSM from '~icons/payment-center-logos/sm';

const { query: { data: student } } = useStudentQuery();
const newPaymentForm = ref<HTMLFormElement | null>(null);
const modalWindow = ref<InstanceType<typeof ModalWindow> | null>(null);
const formState = ref<'none' | 'processing' | 'success' | 'failed'>('none')
const miscData = reactive({
  paymentMethod: 'Asia United Bank'
});

interface PaymentCenter {
  name: string
  icon: FunctionalComponent<SVGAttributes, {}>
}

const paymentCenters: PaymentCenter[] = [
  {name: 'Asia United Bank', icon: IconAUB},
  {name: 'BDO Network Bank', icon: IconBDO},
  {name: 'Cebuana Lhullier', icon: IconCebuana},
  {name: 'GCash', icon: IconGcash},
  {name: 'Metrobank', icon: IconMetrobank},
  {name: 'MLhuillier', icon: IconML},
  {name: 'PayMaya', icon: IconPaymaya},
  {name: 'RD Pawnshop', icon: IconRD},
  {name: 'SM', icon: IconSM}
];

// TODO: support basic ed and techvoc
const higherEducationDepartmentId = 1;

function triggerSubmitForm(_e: Event) {
  newPaymentForm.value?.requestSubmit();
}

function submitForm(e: SubmitEvent) {
  e.preventDefault();
  formState.value = 'processing';

  setTimeout(() => {
    formState.value = 'success';
    setTimeout(() => {
      formState.value = 'none';
      modalWindow.value?.$emit('update:open', false);
    }, 1500);
  }, 1000);
}
</script>
