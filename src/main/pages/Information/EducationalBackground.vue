<template>
  <div>
    <div class="mb-5 flex items-start gap-3">
      <span class="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-xl bg-primary-50 text-primary-500 dark:bg-primary-850 dark:text-primary-200">
        <icon-school aria-hidden="true" class="h-5 w-5" />
      </span>
      <div>
        <h2 class="text-base font-bold tracking-tight text-zinc-900 dark:text-white">Educational Background</h2>
        <p class="mt-0.5 text-sm text-zinc-500 dark:text-primary-200">Schools attended from grade school through postgraduate studies.</p>
      </div>
    </div>

    <div class="space-y-3">
      <section
        v-for="(n, i) in list"
        :key="propertyNames[i]"
        class="rounded-2xl border border-zinc-200/80 bg-zinc-50/50 p-4 dark:border-primary-700 dark:bg-primary-850/50 md:p-5">
        <div class="flex items-center gap-3">
          <span class="flex h-7 w-7 flex-shrink-0 items-center justify-center rounded-lg bg-white text-xs font-bold text-primary-600 ring-1 ring-primary-100 dark:bg-primary-800 dark:text-primary-200 dark:ring-primary-700">
            {{ i + 1 }}
          </span>
          <h3 class="text-sm font-semibold text-zinc-900 dark:text-white">{{ n }}</h3>
        </div>

        <div v-if="!isLoading" class="mt-4 grid gap-4 sm:grid-cols-3">
          <div class="form-control sm:col-span-2">
            <label :for="'school_name_' + i">School Name</label>
            <input
              type="text"
              :name="'school_name_' + i"
              :id="'school_name_' + i"
              :value="student.educationalBackground[propertyNames[i]]?.school ?? ''" />
          </div>
          <div class="form-control">
            <label :for="'school_year_' + i">School Year</label>
            <input
              type="text"
              :name="'school_year_' + i"
              :id="'school_year_' + i"
              :value="student.educationalBackground[propertyNames[i]]?.schoolYear ?? ''" />
          </div>
        </div>
      </section>
    </div>
  </div>
</template>

<script lang="ts" setup>
import IconSchool from '~icons/ion/school-outline';
import { inject } from 'vue';
import { useStudentQuery } from '../../stores/studentStore';
import { studentInjectionKey } from '../../keys';

const propertyNames = ['gradeSchool', 'juniorHighSchool', 'seniorHighSchool', 'college', 'graduateStudies', 'postGraduate'];
const list = ['Grade School', 'Junior High School', 'Senior High School', 'College (For Transferee / Graduates Only)', 'Graduate Studies', 'Post Graduate']
const student = inject(studentInjectionKey)!;
const { isLoading } = useStudentQuery();
</script>
