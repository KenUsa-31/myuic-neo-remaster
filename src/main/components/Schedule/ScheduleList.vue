<template>
  <loading-container :is-loading="isLoading" v-slot="{ isLoading }">
    <box class="flex min-h-[23rem] flex-col">
      <div class="flex items-start justify-between gap-3">
        <div>
          <h2 class="text-[0.6875rem] font-bold uppercase tracking-[0.12em] text-zinc-400 dark:text-primary-300">Class schedule</h2>
          <p class="mt-1 text-sm text-zinc-500 dark:text-primary-200">Your classes for the selected day</p>
        </div>
        <router-link :to="{ name: 'schedule' }" class="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-sm font-semibold text-primary-600 transition-colors hover:bg-primary-50 dark:text-primary-200 dark:hover:bg-primary-700">
          Full week
          <span aria-hidden="true">→</span>
        </router-link>
      </div>

      <div class="mt-3 grid grid-cols-6 gap-1" role="group" aria-label="Choose day">
        <skeleton
          v-if="isLoading"
          :key="'day_' + j"
          v-for="j in 6"
          :delay="j * 250"
          custom-class="h-9 flex-1 rounded-lg bg-zinc-200" />
        <button
          v-else
          type="button"
          :key="'day_' + shortDay"
          v-for="(day, shortDay) in days"
          @click="currentScheduleDay = day"
          :aria-pressed="currentScheduleDay === day"
          :class="[currentScheduleDay === day
            ? 'bg-primary-500 text-white dark:bg-primary-600'
            : 'bg-zinc-100 text-zinc-600 hover:bg-zinc-200 dark:bg-primary-700 dark:text-primary-100 dark:hover:bg-primary-600']"
          class="min-h-[2.25rem] rounded-lg px-1 text-xs font-semibold transition-colors sm:text-sm">{{ day }}</button>
      </div>

      <div class="mt-2 flex flex-1 flex-col">
        <div v-if="isLoading" class="flex flex-col divide-y dark:divide-primary-600">
          <div v-for="i in 3" :key="'sched_skeleton_' + i" class="py-3">
            <div class="flex items-start justify-between gap-3">
              <div class="flex-1 space-y-2">
                <div class="h-4 w-32 animate-pulse rounded bg-zinc-200 dark:bg-primary-700"></div>
                <div class="h-3.5 w-20 animate-pulse rounded bg-zinc-200 dark:bg-primary-700"></div>
              </div>
              <div class="h-5 w-12 animate-pulse rounded-full bg-zinc-200 dark:bg-primary-700"></div>
            </div>
            <div class="mt-2 h-3.5 w-40 animate-pulse rounded bg-zinc-200 dark:bg-primary-700"></div>
          </div>
        </div>

        <empty-state
          v-else-if="currentSchedule.length === 0"
          class="my-auto"
          :icon="IconCalendar"
          title="No classes"
          :description="`Nothing is scheduled for ${currentScheduleDay}.`" />

        <div v-else class="flex flex-col divide-y dark:divide-primary-600">
          <article
            :key="'sched_' + si"
            v-for="(sub, si) in currentSchedule"
            :class="{ 'border-l-4 border-primary-500': isCurrentClass(sub) }"
            class="py-3">
            <div class="flex items-start justify-between gap-3">
              <div class="min-w-0">
                <p class="font-semibold text-zinc-900 dark:text-white">{{ sub.name }}</p>
                <p class="mt-0.5 text-sm text-zinc-500 dark:text-primary-200">
                  {{ sub.fromTime }} – {{ sub.toTime }}
                </p>
              </div>
              <badge v-if="isCurrentClass(sub)" theme="primary" size="sm">Now</badge>
              <badge v-else-if="sub === nextClass" theme="info" size="sm">Up next</badge>
            </div>
            <div class="mt-1.5 flex flex-wrap items-center gap-x-2 gap-y-1 text-sm text-zinc-600 dark:text-primary-100">
              <span>{{ sub.code }}</span>
              <span aria-hidden="true">·</span>
              <span v-if="sub.room">{{ sub.room }}</span>
              <span v-if="sub.room && sub.instructor" aria-hidden="true">·</span>
              <span v-if="sub.instructor">{{ sub.instructor }}</span>
            </div>
          </article>
        </div>
      </div>
    </box>
  </loading-container>
</template>

<script lang="ts" setup>
import { computed, inject, ref } from 'vue';
import { useSchedulesQuery, days, NormalizedCourseSchedule } from '../../stores/scheduleStore';
import Box from '../ui/Box.vue';
import Badge from '../ui/Badge.vue';
import LoadingContainer from '../ui/LoadingContainer.vue';
import Skeleton from '../ui/Skeleton.vue';
import EmptyState from '../ui/EmptyState.vue';
import { formatDatetime, now, parse12hour } from '../../utils';
import IconCalendar from '~icons/ion/calendar-clear-outline';
import { currentSemesterIdKey } from '../../stores/studentStore';

const currentSemesterId = inject(currentSemesterIdKey);
const { getScheduleByDay, isLoading } = useSchedulesQuery(currentSemesterId!);
const currentScheduleDay = ref(formatDatetime(now, 'EEE'));
if (currentScheduleDay.value === 'Sun') {
  currentScheduleDay.value = 'Mon';
}

const currentSchedule = getScheduleByDay(currentScheduleDay);

function toMinutes(time: string) {
  const { hours, minutes, amPm } = parse12hour(time);
  let hour = hours % 12;
  if (amPm === 'pm') hour += 12;
  return hour * 60 + minutes;
}

const nowMinutes = now.getHours() * 60 + now.getMinutes();
const todayLabel = formatDatetime(now, 'EEE');

function isCurrentClass(course: NormalizedCourseSchedule) {
  if (currentScheduleDay.value !== todayLabel || isLoading.value) return false;
  return nowMinutes >= toMinutes(course.fromTime) && nowMinutes < toMinutes(course.toTime);
}

const nextClass = computed(() => {
  if (currentScheduleDay.value !== todayLabel || isLoading.value) return undefined;
  return currentSchedule.value.find(course => toMinutes(course.fromTime) > nowMinutes);
});
</script>
