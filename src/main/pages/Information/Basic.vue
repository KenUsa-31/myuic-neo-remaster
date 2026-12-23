<template>
  <div class="space-y-8">
    <section>
      <div class="mb-5 flex items-start gap-3">
        <span class="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-xl bg-primary-50 text-primary-500 dark:bg-primary-850 dark:text-primary-200">
          <icon-id-card aria-hidden="true" class="h-5 w-5" />
        </span>
        <div>
          <h2 class="text-base font-bold tracking-tight text-zinc-900 dark:text-white">Identifiers</h2>
          <p class="mt-0.5 text-sm text-zinc-500 dark:text-primary-200">Unique, computer-generated information used for reference.</p>
        </div>
      </div>
      <div class="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <div class="form-control">
          <label for="lrn_number">LRN Number</label>
          <input type="text" name="lrn_number" id="lrn_number" :value="student.LRN" readonly />
        </div>
        <div class="form-control">
          <label for="id_number">ID Number</label>
          <input type="text" name="id_number" id="id_number" :value="student.number" readonly />
        </div>
        <div class="form-control">
          <label for="acr_number">ACR Number</label>
          <input type="text" name="acr_number" id="acr_number" :value="student.ACR" readonly />
          <span class="hint-text">For foreign students only</span>
        </div>
      </div>
    </section>

    <section class="border-t border-zinc-200/80 pt-8 dark:border-primary-700">
      <div class="mb-5 flex items-start gap-3">
        <span class="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-xl bg-primary-50 text-primary-500 dark:bg-primary-850 dark:text-primary-200">
          <icon-person aria-hidden="true" class="h-5 w-5" />
        </span>
        <div>
          <h2 class="text-base font-bold tracking-tight text-zinc-900 dark:text-white">Personal Information</h2>
          <p class="mt-0.5 text-sm text-zinc-500 dark:text-primary-200">Information used for identification.</p>
        </div>
      </div>

      <div class="space-y-6">
        <div>
          <h3 class="mb-3 text-sm font-semibold text-zinc-800 dark:text-primary-50">Name</h3>
          <div class="grid gap-4 sm:grid-cols-2">
            <div class="form-control">
              <label for="last_name">Last Name</label>
              <input type="text" name="last_name" id="last_name" v-model="student.lastName" />
            </div>
            <div class="form-control">
              <label for="first_name">First Name</label>
              <input type="text" name="first_name" id="first_name" v-model="student.firstName" />
            </div>
            <div class="form-control">
              <label for="middle_name">Middle Name</label>
              <input type="text" name="middle_name" id="middle_name" v-model="student.middleName" />
              <span class="hint-text">The full version of your middle initial.</span>
            </div>
            <div class="form-control">
              <label for="suffix">Suffix</label>
              <input type="text" name="suffix" id="suffix" v-model="student.suffix" />
            </div>
          </div>
        </div>

        <div class="border-t border-zinc-100 pt-6 dark:border-primary-700/60">
          <h3 class="mb-3 text-sm font-semibold text-zinc-800 dark:text-primary-50">Birth Information</h3>
          <div class="grid gap-4 sm:grid-cols-2">
            <div class="form-control">
              <label for="gender">Gender</label>
              <loading-container :is-loading="gendersQuery.isLoading" v-slot="{ isLoading }">
                <select name="gender" id="gender" v-model="student.gender" :disabled="isLoading">
                  <option v-if="isLoading" selected>Loading...</option>
                  <option v-for="g in gendersQuery.data" :key="g" :value="g">{{ g }}</option>
                </select>
              </loading-container>
            </div>
            <div class="form-control">
              <label for="birth_date">Birth Date</label>
              <input type="text" name="birth_date" id="birth_date" v-model="student.birthDate" />
            </div>
            <div class="form-control sm:col-span-2">
              <label for="birth_place">Birth Place</label>
              <input type="text" name="birth_place" id="birth_place" v-model="student.birthPlace" />
            </div>
          </div>
        </div>

        <div class="border-t border-zinc-100 pt-6 dark:border-primary-700/60">
          <h3 class="mb-3 text-sm font-semibold text-zinc-800 dark:text-primary-50">Origin</h3>
          <div class="grid gap-4 sm:grid-cols-2">
            <div class="form-control">
              <label for="nationality">Nationality</label>
              <loading-container :is-loading="nationalitiesQuery.isLoading" v-slot="{ isLoading }">
                <select name="nationality" id="nationality" v-model="student.nationality" :disabled="isLoading">
                  <option v-if="isLoading" selected>Loading...</option>
                  <option v-for="n in nationalitiesQuery.data" :key="n" :value="n">{{ n }}</option>
                </select>
              </loading-container>
            </div>
            <div class="form-control">
              <label for="ethnic_group">Ethnic Group</label>
              <loading-container :is-loading="ethnicGroupsQuery.isLoading" v-slot="{ isLoading }">
                <select name="ethnic_group" id="ethnic_group" v-model="student.ethnicGroup" :disabled="isLoading">
                  <option v-if="isLoading" selected>Loading...</option>
                  <option v-for="eg in ethnicGroupsQuery.data" :key="eg" :value="eg">{{ eg }}</option>
                </select>
              </loading-container>
            </div>
          </div>
        </div>

        <div class="border-t border-zinc-100 pt-6 dark:border-primary-700/60">
          <h3 class="mb-3 text-sm font-semibold text-zinc-800 dark:text-primary-50">Religion / Beliefs</h3>
          <div class="grid gap-4 sm:grid-cols-2">
            <div class="form-control sm:col-span-2">
              <label for="religion">Religion</label>
              <loading-container :is-loading="religionsQuery.isLoading" v-slot="{ isLoading }">
                <select name="religion" id="religion" v-model="student.religion" :disabled="isLoading">
                  <option v-if="isLoading" selected>Loading...</option>
                  <option v-for="r in religionsQuery.data" :key="r" :value="r">{{ r }}</option>
                </select>
              </loading-container>
            </div>

            <label for="has_baptized" class="flex cursor-pointer items-center gap-3 rounded-xl border border-zinc-200 bg-zinc-50/70 px-4 py-3 text-sm font-medium text-zinc-700 transition-colors hover:border-primary-300 dark:border-primary-700 dark:bg-primary-850/50 dark:text-primary-100 dark:hover:border-primary-600">
              <input type="checkbox" name="has_baptized" id="has_baptized" :checked="student.baptized" />
              <span>I am baptized.</span>
            </label>

            <label for="has_confirmed" class="flex cursor-pointer items-center gap-3 rounded-xl border border-zinc-200 bg-zinc-50/70 px-4 py-3 text-sm font-medium text-zinc-700 transition-colors hover:border-primary-300 dark:border-primary-700 dark:bg-primary-850/50 dark:text-primary-100 dark:hover:border-primary-600">
              <input type="checkbox" name="has_confirmed" id="has_confirmed" :checked="student.confirmed" />
              <span>I am confirmed. (For Roman Catholics)</span>
            </label>
          </div>
        </div>

        <div class="border-t border-zinc-100 pt-6 dark:border-primary-700/60">
          <h3 class="mb-3 text-sm font-semibold text-zinc-800 dark:text-primary-50">Contact Information</h3>
          <div class="grid gap-4 sm:grid-cols-2">
            <div class="form-control">
              <label for="email_address">E-mail Address</label>
              <input type="email" name="email_address" id="email_address" v-model="student.email" />
            </div>
            <div class="form-control">
              <label for="contact_no">Contact Number</label>
              <input type="text" name="contact_no" id="contact_no" v-model="student.contactNumber" />
            </div>
          </div>
        </div>

        <div class="border-t border-zinc-100 pt-6 dark:border-primary-700/60">
          <h3 class="mb-3 text-sm font-semibold text-zinc-800 dark:text-primary-50">Address</h3>
          <div class="grid gap-4 sm:grid-cols-2">
            <div class="form-control sm:col-span-2">
              <label for="address">Full Address</label>
              <input type="text" name="address" id="address" v-model="student.address.address" />
            </div>
            <div class="form-control">
              <label for="city">City</label>
              <input type="text" name="city" id="city" v-model="student.address.city" />
            </div>
            <div class="form-control">
              <label for="Province">Province</label>
              <input type="text" name="province" id="province" v-model="student.address.province" />
            </div>
            <div class="form-control">
              <label for="region">Region</label>
              <input type="text" name="region" id="region" v-model="student.address.region" />
            </div>
          </div>
        </div>
      </div>
    </section>
  </div>
</template>

<script lang="ts" setup>
import IconIdCard from '~icons/ion/id-card-outline';
import IconPerson from '~icons/ion/person-outline';
import LoadingContainer from '../../components/ui/LoadingContainer.vue';
import { useGendersQuery, useNationalitiesQuery, useEthnicGroupsQuery, useReligionsQuery } from '../../stores/formStore';
import { inject } from 'vue';
import { studentInjectionKey } from '../../keys';

const student = inject(studentInjectionKey)!;
const gendersQuery = useGendersQuery();
const nationalitiesQuery = useNationalitiesQuery();
const ethnicGroupsQuery = useEthnicGroupsQuery();
const religionsQuery = useReligionsQuery();
</script>
