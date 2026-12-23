<template>
  <listbox
    as="div"
    class="semester-selector px-2"
    :class="{ 'is-compact': compact }"
    v-model="currentSemesterId">
    <div class="relative" :class="{ 'md:pt-4': !compact }">
      <listbox-button
        :disabled="isLoading"
        :class="[
          isLoading ? 'cursor-default' : 'cursor-pointer hover:border-primary-300 hover:bg-primary-50/50 dark:hover:border-primary-500 dark:hover:bg-primary-700',
          compact ? 'w-auto max-w-full' : 'w-full'
        ]"
        class="relative flex items-center justify-between gap-2 rounded-xl border border-zinc-200 bg-white px-3 py-2 text-left shadow-sm transition-colors focus:outline-none dark:border-primary-700 dark:bg-primary-800">
        <div
          :class="{ 'space-y-2': isLoading }"
          class="flex min-w-0 flex-col">
          <span v-if="!compact" class="text-[0.6875rem] font-semibold uppercase tracking-wider text-zinc-400 dark:text-primary-300">Semester</span>
          <skeleton v-if="compact || isLoading" :delay="3 * 250" custom-class="h-4 w-36 max-w-full bg-zinc-200 dark:bg-primary-700">
            <span class="block truncate text-sm font-semibold text-zinc-900 dark:text-white">
              {{ currentSemester.display.semester }}<template v-if="currentSemester.display.year"> · {{ currentSemester.display.year }}</template>
            </span>
          </skeleton>
          <template v-else>
            <span class="truncate text-sm font-semibold text-zinc-900 dark:text-white">{{ currentSemester.display.semester }}</span>
            <span class="truncate text-xs text-zinc-500 dark:text-primary-200">{{ currentSemester.display.year }}</span>
          </template>
        </div>
        <icon-chevron-down aria-hidden="true" class="h-4 w-4 flex-shrink-0 text-primary-400" />
      </listbox-button>
      <transition
        enter-active-class="transition duration-100 ease-out"
        enter-from-class="transform scale-95 opacity-0"
        enter-to-class="transform scale-100 opacity-100"
        leave-active-class="transition duration-75 ease-out"
        leave-from-class="transform scale-100 opacity-100"
        leave-to-class="transform scale-95 opacity-0">
        <listbox-options
          :class="compact ? 'w-max min-w-full' : 'w-full'"
          class="absolute left-0 z-30 mt-1.5 max-h-64 overflow-auto rounded-xl border border-zinc-200 bg-white py-1 text-base shadow-xl focus:outline-none dark:border-primary-700 dark:bg-primary-800 sm:text-sm">
          <listbox-option as="template" :key="semester.id" :value="semester.id" v-for="(semester, si) in filteredSemesterList">
            <li :class="[currentSemesterId == semester.id ? 'bg-primary-50 text-primary-700 dark:bg-primary-700 dark:text-white' : '', 'relative flex cursor-pointer select-none items-center py-2.5 pl-3 pr-9 hover:bg-zinc-100 dark:hover:bg-primary-700']">
              <div
                :class="{ 'space-y-2': isLoading }"
                class="flex min-w-0 flex-col">
                <skeleton :delay="(4 + (si + 1)) * 250" custom-class="h-4 w-36 bg-zinc-200">
                  <span class="font-semibold">{{ semester.display.semester }}</span>
                </skeleton>
                <skeleton :delay="(4 + (si + 1)) * 250" custom-class="h-3.5 w-24 bg-zinc-200">
                  <span class="text-sm">{{ semester.display.year }}</span>
                </skeleton>
              </div>
            </li>
          </listbox-option>
        </listbox-options>
      </transition>
    </div>
  </listbox>
</template>

<script setup lang="ts">
import { computed, inject, onBeforeUnmount, watch } from 'vue';
import { currentSemesterIdKey, useAdditionalInfoQuery, useStudentQuery } from '../../stores/studentStore';

import { Listbox, ListboxButton, ListboxOptions, ListboxOption } from '@headlessui/vue';
import IconChevronDown from '~icons/ion/chevron-down';
import Skeleton from './Skeleton.vue';
import { useLoadState } from '../../utils';

defineProps({
  compact: {
    type: Boolean,
    default: false
  }
});

const emit = defineEmits(['update:semesterId']);
const isLoading = useLoadState();
const currentSemesterId = inject(currentSemesterIdKey);
const { semesterList, currentSemester, infoQuery } = useAdditionalInfoQuery(currentSemesterId);
const { query: { data: student } } = useStudentQuery();
const firstEnrolledYear = computed(() => 2000 + parseInt((student.value?.number ?? '20123').substring(0, 2)));
const currentYear = new Date().getFullYear();
const graduateYear = computed(() => firstEnrolledYear.value + 4);
const lastEnrolledYear = computed(() => Math.min(currentYear, graduateYear.value));
const filteredSemesterList = computed(() => {
  return semesterList.value.filter(s => {
    const isSummer = s.label.startsWith('Summer');
    // do not show if:
    // - summer of the first enrolled year or summer of the graduated year
    // - scope is beyond between the first and the last enrolled year
    //   - if the current year is not graduate year, past the current year
    if (isSummer && (s.fromYear === firstEnrolledYear.value || s.fromYear === graduateYear.value)) {
      return false;
    } else if (s.fromYear < firstEnrolledYear.value || s.fromYear > lastEnrolledYear.value) {
      return false;
    } else if (infoQuery.data.value && s.id > infoQuery.data.value.semesterId) {
      return false;
    }
    return true;
  }).reverse();
});

const unwatch = watch(currentSemesterId!, (newId, oldId) => {
  if (newId === oldId) return;
  emit('update:semesterId', newId);
});

onBeforeUnmount(unwatch);
</script>

<style scoped>
.semester-selector.is-compact {
  display: inline-block;
  max-width: 100%;
  padding-left: 0;
  padding-right: 0;
}
</style>
