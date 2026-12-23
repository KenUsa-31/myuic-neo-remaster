<template>
  <div class="space-y-8">
    <section>
      <div class="mb-5 flex items-start gap-3">
        <span class="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-xl bg-primary-50 text-primary-500 dark:bg-primary-850 dark:text-primary-200">
          <icon-people aria-hidden="true" class="h-5 w-5" />
        </span>
        <div>
          <h2 class="text-base font-bold tracking-tight text-zinc-900 dark:text-white">Family Background</h2>
          <p class="mt-0.5 text-sm text-zinc-500 dark:text-primary-200">Household details and family contact information.</p>
        </div>
      </div>

      <div class="grid gap-4 sm:grid-cols-2">
        <div class="form-control">
          <label for="parents_status">Parents Status</label>
          <loading-container :is-loading="parentRelationshipStatusesQuery.isLoading" v-slot="{ isLoading }">
            <select name="parents_status" id="parents_status" :value="student.parentInformation.status" :disabled="isLoading">
              <option v-if="isLoading">Loading...</option>
              <option v-for="n in parentRelationshipStatusesQuery.data" :key="n" :value="n">{{ n }}</option>
            </select>
          </loading-container>
        </div>
        <div class="form-control">
          <label for="monthly_family_income">Monthly Family Income</label>
          <loading-container :is-loading="incomeGroupsQuery.isLoading" v-slot="{ isLoading }">
            <select name="monthly_family_income" id="monthly_family_income" :value="student.parentInformation.incomeGroup" :disabled="isLoading">
              <option v-if="isLoading">Loading...</option>
              <option v-for="n in incomeGroupsQuery.data" :key="n" :value="n">{{ n }}</option>
            </select>
          </loading-container>
        </div>
        <div class="form-control sm:col-span-2">
          <label for="contact_no">Contact Number</label>
          <input type="text" name="contact_no" id="contact_no" :value="student.parentInformation.contactNumber" />
        </div>
        <div class="form-control sm:col-span-2">
          <label for="address">Full Address</label>
          <input type="text" name="address" id="address" :value="student.parentInformation.address.address" />
        </div>
        <div class="form-control">
          <label for="city">City</label>
          <input type="text" name="city" id="city" :value="student.parentInformation.address.city" />
        </div>
      </div>
    </section>

    <section class="border-t border-zinc-200/80 pt-8 dark:border-primary-700">
      <div class="mb-5 flex items-start gap-3">
        <span class="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-xl bg-primary-50 text-primary-500 dark:bg-primary-850 dark:text-primary-200">
          <icon-people aria-hidden="true" class="h-5 w-5" />
        </span>
        <div>
          <h2 class="text-base font-bold tracking-tight text-zinc-900 dark:text-white">Parent Information</h2>
          <p class="mt-0.5 text-sm text-zinc-500 dark:text-primary-200">Additional information for your mother and/or father.</p>
        </div>
      </div>

      <div class="grid gap-4 lg:grid-cols-2">
        <div
          :key="key"
          v-for="(label, key) in parentsKV"
          class="rounded-2xl border border-zinc-200/80 bg-zinc-50/50 p-4 dark:border-primary-700 dark:bg-primary-850/50 md:p-5">
          <h3 class="text-sm font-bold uppercase tracking-wide text-primary-600 dark:text-primary-200">{{ label }}</h3>

          <div class="mt-4 grid gap-4 sm:grid-cols-2">
            <div class="form-control">
              <label :for="key + '_name'">Full Name</label>
              <input type="text" :name="key + '_name'" :id="key + '_name'" v-model="student.parentInformation[key].name" />
            </div>
            <div class="form-control">
              <label :for="key + '_educational_attainment'">Educational Attainment</label>
              <input type="text" :name="key + '_educational_attainment'" :id="key + '_educational_attainment'" v-model="student.parentInformation[key].educationalAttainment" />
            </div>
          </div>

          <h4 class="mb-3 mt-5 text-xs font-semibold uppercase tracking-wider text-zinc-500 dark:text-primary-300">Employment Information</h4>
          <div class="grid gap-4 sm:grid-cols-2">
            <div class="form-control">
              <label :for="key + '_occupation'">Occupation</label>
              <input type="text" :name="key + '_occupation'" :id="key + '_occupation'" v-model="student.parentInformation[key].occupation" />
            </div>
            <div class="form-control">
              <label :for="key + '_office_contact_number'">Contact Number</label>
              <input type="text" :name="key + '_office_contact_number'" :id="key + '_office_contact_number'" v-model="student.parentInformation[key].officeContactNumber" />
            </div>
            <div class="form-control sm:col-span-2">
              <label :for="key + '_employment_address'">Employment Address</label>
              <input type="text" :name="key + '_employment_address'" :id="key + '_employment_address'" v-model="student.parentInformation[key].employer" />
            </div>
          </div>
        </div>
      </div>
    </section>
  </div>
</template>

<script lang="ts" setup>
import IconPeople from '~icons/ion/people-outline';
import { inject } from 'vue';
import LoadingContainer from '../../components/ui/LoadingContainer.vue';
import { useParentRelationshipsQuery, useIncomeGroupsQuery } from '../../stores/formStore';
import { studentInjectionKey } from '../../keys';

const student = inject(studentInjectionKey)!;
const parentRelationshipStatusesQuery = useParentRelationshipsQuery();
const incomeGroupsQuery = useIncomeGroupsQuery();
const parentsKV = {
  'father': 'Father',
  'mother': 'Mother'
}
</script>
