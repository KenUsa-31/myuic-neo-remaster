<template>
  <dashboard-scaffold child-menu-class="md:hidden" container-class="page-container pb-28 pt-4 md:pb-10">
    <template #actions>
      <Button v-if="$route.name !== 'account-information'" theme="primary" @click="saveInformation" :icon="IconSave" text="Save changes" />
    </template>

    <div class="flex flex-col gap-4 md:flex-row md:items-start">
      <aside class="hidden w-64 flex-shrink-0 md:block">
        <nav aria-label="Information sections" class="surface-card sticky top-24 flex flex-col gap-1 p-2">
          <p class="px-3 pb-1 pt-2 text-[0.6875rem] font-bold uppercase tracking-[0.12em] text-zinc-400 dark:text-primary-300">
            On this page
          </p>
          <router-link
            v-for="r in childRouteLinks"
            :key="r.name"
            :to="r"
            v-slot="{ isExactActive, href, navigate }"
            custom>
            <a
              :href="href"
              @click="navigate"
              :aria-current="isExactActive ? 'page' : undefined"
              :class="isExactActive
                ? 'bg-primary-50 text-primary-700 dark:bg-primary-700 dark:text-white'
                : 'text-zinc-600 hover:bg-zinc-50 hover:text-zinc-900 dark:text-primary-100 dark:hover:bg-primary-700 dark:hover:text-white'"
              class="flex min-h-[2.75rem] items-center justify-between gap-2 rounded-xl px-3 py-2 text-sm font-medium transition-colors">
              <span>{{ r.title }}</span>
              <icon-chevron-right aria-hidden="true" class="h-4 w-4 flex-shrink-0 text-primary-400" />
            </a>
          </router-link>
        </nav>
      </aside>

      <div class="min-w-0 flex-1">
        <loading-container :is-loading="isLoading" v-slot="{ isLoading }">
          <div v-if="!isLoading" class="surface-card p-5 md:p-6">
            <router-view></router-view>
          </div>
          <div v-else class="surface-card space-y-6 p-5 md:p-6" aria-hidden="true">
            <div class="flex items-center gap-3">
              <div class="h-10 w-10 animate-pulse rounded-xl bg-zinc-200 dark:bg-primary-700"></div>
              <div class="space-y-2">
                <div class="h-4 w-32 animate-pulse rounded bg-zinc-200 dark:bg-primary-700"></div>
                <div class="h-3 w-48 animate-pulse rounded bg-zinc-200 dark:bg-primary-700"></div>
              </div>
            </div>
            <div class="grid gap-4 sm:grid-cols-2">
              <div v-for="i in 4" :key="'info_skeleton_' + i" class="space-y-2">
                <div class="h-3.5 w-20 animate-pulse rounded bg-zinc-200 dark:bg-primary-700"></div>
                <div class="h-10 w-full animate-pulse rounded-xl bg-zinc-100 dark:bg-primary-850"></div>
              </div>
            </div>
          </div>
        </loading-container>
      </div>
    </div>
  </dashboard-scaffold>
</template>

<script lang="ts" setup>
import LoadingContainer from '../components/ui/LoadingContainer.vue';
import IconSave from '~icons/ion/save';
import DashboardScaffold from '../components/ui/DashboardScaffold.vue';
import Button from '../components/ui/Button.vue';
import IconChevronRight from '~icons/ion/chevron-right';

import { useStudentQuery } from '../stores/studentStore';
import { computed, onMounted, provide, reactive, watch } from 'vue';
import { Student } from '@myuic-api/types';
import { notify } from 'notiwind';
import { useMutation } from '@tanstack/vue-query';
import { client } from '../client';
import { deepReactiveUpdate } from '../utils';
import { studentInjectionKey } from '../keys';
import { useNav } from '../composables/nav';

const { isLoading, query: { data, refetch: refetchStudent } } = useStudentQuery();
const studentData = reactive<Student>({
  LRN: '',
  ACR: '',
  ID: '',
  number: '',
  lastName: '',
  firstName: '',
  middleName: '',
  suffix: '',
  gender: 'Male',
  birthDate: new Date(),
  birthPlace: '',
  religion: 'Roman Catholic',
  ethnicGroup: '',
  nationality: 'Afghan',
  contactNumber: '',
  email: '',
  baptized: false,
  confirmed: false,
  address: {
    address: '',
    city: '',
    region: '',
    province: ''
  },
  guardianInformation: {
    name: '',
    address: {
      address: '',
      city: '',
      region: '',
      province: ''
    },
    contactNumber: ''
  },
  educationalBackground: {
    gradeSchool: {
      school: '',
      schoolYear: ''
    },
    juniorHighSchool: {
      school: '',
      schoolYear: ''
    },
    seniorHighSchool: {
      school: '',
      schoolYear: ''
    },
    college: {
      school: '',
      schoolYear: ''
    },
    graduate: {
      school: '',
      schoolYear: ''
    },
    postGraduate: {
      school: '',
      schoolYear: ''
    }
  },
  parentInformation: {
    mother: {
      name: '',
      educationalAttainment: '',
      employer: '',
      occupation: '',
      officeContactNumber: ''
    },
    father: {
      name: '',
      educationalAttainment: '',
      employer: '',
      occupation: '',
      officeContactNumber: ''
    },
    status: 'Living Together',
    address: {
      address: '',
      city: '',
      region: '',
      province: ''
    },
    contactNumber: '',
    incomeGroup: 'less than 10,000 / month'
  },
});

const { mutateAsync } = useMutation((s: Student) => client.updateStudent(s), {
  onMutate: () => {
    notify({
      type: 'info',
      text: 'Saving your information...',
    });
  },
});

const saveInformation = async () => {
  await mutateAsync(studentData, {
    onSuccess: async ({ message }) => {
      notify({
        type: 'success',
        text: message,
      });
      await refetchStudent();
    }
  });
}

const replaceStudentData = (newData: Student) => {
  deepReactiveUpdate(newData, studentData);
}

// triggered only once student data is received.
watch(isLoading, () => {
  if (typeof data.value !== 'undefined') {
    replaceStudentData(data.value);
  }
});

onMounted(() => {
  if (typeof data.value !== 'undefined') {
    replaceStudentData(data.value);
  }
});

const { currentEntry } = useNav();
const childRouteLinks = computed(() => currentEntry.value?.children ?? []);
provide(studentInjectionKey, studentData);
</script>
