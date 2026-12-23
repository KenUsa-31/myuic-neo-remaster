<template>
  <modal-window
    title="Evaluate Course"
    :subtitle="course.name + ' / ' + course.code"
    :open="isOpen"
    :should-close="warnUserOnClose"
    @update:open="handleModal"
    content-class="flex overflow-hidden"
    modal-class="max-w-4xl w-full">
      <loading-container :is-loading="isLoading || isProcessing" v-slot="{ isLoading }">
        <div v-if="isLoading" class="w-full sticky left-0 inset-y-0 flex justify-center items-center py-32">
          <loader class="h-13 w-13" />
        </div>

        <div class="flex h-full w-full flex-col md:flex-row" v-else-if="!isDone">
          <tab-group vertical manual :selected-index="step" @change="step = $event">
            <tab-list class="steps-nav">
              <Tab as="div">
                <button class="tab-section-link">Reminders</button>
              </Tab>
              <Tab v-if="!isSingle" as="div">
                <button class="tab-section-link" :disabled="1 > step">Notice</button>
              </Tab>
              <Tab v-for="(cat, ci) in data!.categories" :key="cat.title" as="div">
                <button class="tab-section-link" :disabled="ci + tabOffsetStart > step">{{ cat.title }}</button>
              </Tab>
              <Tab as="div">
                <button class="tab-section-link" :disabled="categoriesLength + tabOffsetStart > step">Comments</button>
              </Tab>
              <Tab as="div">
                <button class="tab-section-link" :disabled="categoriesLength + tabOffsetStart + 1 > step">Summary</button>
              </Tab>
            </tab-list>
            <tab-panels ref="panelRef" class="min-w-0 flex-1 overflow-y-auto pb-6 pt-3 md:max-h-[60vh] md:min-h-[60vh]">
              <tab-panel class="px-3 py-2 md:px-6">
                <div class="mb-4 text-center">
                  <h3 class="text-xl font-bold text-zinc-900 dark:text-white">Reminders</h3>
                  <p class="mt-1 text-sm text-zinc-600 dark:text-primary-200">
                    Please keep the following in mind when evaluating the teacher:
                  </p>
                </div>
                <ol class="list-inside list-decimal space-y-2">
                  <li>Read all the items in each of the category the instructor will be evaluated.</li>
                  <li>Read the description of each of the rating code.</li>
                  <li>
                    Rate the faculty according to the rubric of the rating scale. The Rating Scale for this classroom evaluation instrument is as follows:
                    <ul class="mt-2 ml-2 list-inside list-disc space-y-1">
                      <li class="font-bold">4 - Very Evident</li>
                      <li class="font-bold">3 - Evident</li>
                      <li class="font-bold">2 - Slightly Evident</li>
                      <li class="font-bold">1 - Not evident</li>
                    </ul>
                  </li>
                </ol>
              </tab-panel>

              <tab-panel v-if="!isSingle" class="mx-auto px-3 pb-6 pt-2 md:px-6">
                <div class="mb-4 text-center">
                  <h3 class="text-xl font-bold text-zinc-900 dark:text-white">Notice</h3>
                  <p class="mt-1 text-sm text-zinc-600 dark:text-primary-200">The following courses have been detected by the evaluation utility:</p>
                </div>
                <div class="flex flex-col gap-3 py-2">
                  <box :key="'sub_' + sub.code + '_' + sub.type" v-for="(sub, si) in courses">
                    <div class="flex flex-row items-center gap-3">
                      <div class="h-11 w-11 flex-shrink-0">
                        <div
                          :style="{ backgroundImage: `url(${sub.instructorImageUrl})` }"
                          class="h-full w-full rounded-full bg-zinc-200 bg-cover bg-center dark:bg-primary-700"></div>
                      </div>
                      <div class="min-w-0">
                        <h3 class="font-semibold text-zinc-900 dark:text-white">{{ sub.name }}</h3>
                        <p class="text-sm text-zinc-500 dark:text-primary-200">{{ sub.instructor }} · {{ sub.type }}{{ si == 0 || shouldEvaluateAll ? ' · Selected' : '' }}</p>
                      </div>
                    </div>
                  </box>
                </div>
                <div class="px-3 pb-2 pt-3 md:px-6">
                  <label for="should_evaluate_all" class="flex cursor-pointer items-center gap-3 rounded-xl border border-zinc-200 bg-zinc-50/70 px-4 py-3 text-sm font-medium text-zinc-700 transition-colors hover:border-primary-300 dark:border-primary-700 dark:bg-primary-850/50 dark:text-primary-100">
                    <input type="checkbox" id="should_evaluate_all" v-model="shouldEvaluateAll">
                    <span>Evaluate all of the courses aforementioned at once.</span>
                  </label>
                </div>
              </tab-panel>

              <tab-panel :key="cat.title" v-for="(cat, i) in data!.categories" class="flex flex-col divide divide-y">
                <div class="flex flex-col pt-2">
                  <div class="mb-4 px-3 text-center md:px-6">
                    <h3 class="text-xl font-bold text-zinc-900 dark:text-white">{{ cat.title }}</h3>
                    <p class="mt-1 text-sm text-zinc-600 dark:text-primary-200">{{ cat.description }}</p>
                  </div>
                  <div
                    class="border-t flex"
                    :class="{ 'border-b': qi == cat.questions.length - 1 }"
                    :key="'q_' + i + '_' + qi" v-for="(q, qi) in cat.questions">
                    <div class="pl-4 py-4">
                      <span
                        :class="{ 'border-primary-400 bg-primary-400 text-white': isQuestionAnswered(i, qi) }"
                        class="block text-center rounded-full p-2 border dark:border-primary-600 h-10 w-10">{{ qi + 1 }}</span>
                    </div>

                    <div class="flex flex-col flex-1 p-4">
                      <p class="pb-3">{{ q }}</p>

                      <div class="grid w-full grid-cols-2 gap-2 sm:grid-cols-4">
                        <Button
                          v-for="(rLabel, r) in ratings"
                          @click="setRatingAnswers(getQIndex(i, qi), r)"
                          :key="'r_' + r"
                          :disabled="qi != 0 && !isQuestionAnswered(i, qi - 1)"
                          :theme="isQuestionEqualsTo(i, qi, r) ? 'primary' : 'light'"
                          class="w-full">
                          {{ rLabel }}
                        </Button>
                      </div>
                    </div>
                  </div>
                </div>
              </tab-panel>

              <tab-panel class="flex flex-col px-3 pt-2 md:px-6">
                <div class="flex flex-col">
                  <div class="mb-3 text-center">
                    <h3 class="text-xl font-bold text-zinc-900 dark:text-white">Comments</h3>
                    <p class="mt-1 text-sm text-zinc-600 dark:text-primary-200">Share your feedback about the instructor and course.</p>
                  </div>

                  <form @submit.prevent="">
                    <div class="grid gap-4">
                      <div class="form-control w-full" :key="'comment_' + ci" v-for="(cq, ci) in commentQuestions">
                        <label :for="'comment_' + ci">{{ cq }}</label>
                        <textarea :id="'comment_' + ci" class="h-24" v-model="comments[ci]" required />
                      </div>
                    </div>
                  </form>
                </div>
              </tab-panel>

              <tab-panel class="flex flex-col pt-2">
                <div class="flex flex-col">
                  <div class="mb-4 px-3 text-center md:px-6">
                    <h3 class="text-xl font-bold text-zinc-900 dark:text-white">Summary</h3>
                    <p class="mt-1 text-sm text-zinc-600 dark:text-primary-200">Review your answers before submitting.</p>
                  </div>

                  <section :key="cat.title" v-for="(cat, i) in data!.categories" class="border-t py-3 px-3 md:px-6">
                    <h3 class="font-semibold mb-2">{{ cat.title }}</h3>
                    <div class="flex flex-col gap-3">
                      <div
                        :key="'summary_q_' + i + '_' + qi" v-for="(q, qi) in cat.questions"
                        class="flex justify-between">
                        <p class="w-3/4">{{ q }}</p>
                        <p class="w-1/4 font-semibold text-right">
                          {{ isQuestionEqualsTo(i, qi, 0) ? 'None' : ratings[ratingAnswers[getQIndex(i, qi)]] }}
                        </p>
                      </div>
                    </div>
                  </section>

                  <section :key="'summary_comment_' + ci" v-for="(cq, ci) in commentQuestions" class="border-t py-3 px-3 md:px-6">
                    <h3 class="mb-2">{{ cq }}</h3>
                    <p class="font-semibold">{{ comments[ci].length === 0 ? 'N/A' : comments[ci] }}</p>
                  </section>
                </div>
              </tab-panel>
            </tab-panels>
          </tab-group>
        </div>

        <div class="flex h-full w-full flex-col items-center justify-center px-4 py-12 text-center" v-else>
          <div class="flex h-16 w-16 items-center justify-center rounded-full bg-success-50 dark:bg-success-900">
            <icon-done class="h-9 w-9 text-success-500 dark:text-success-200" />
          </div>
          <h2 class="mt-3 text-xl font-bold text-zinc-900 dark:text-white">Your evaluation is done!</h2>
          <p class="mt-1 text-sm text-zinc-500 dark:text-primary-200">Please wait for the evaluation utility to close.</p>
        </div>
      </loading-container>

    <template #footer>
      <div v-if="shouldShowButtons" class="flex justify-end gap-2">
        <Button v-if="step > 0" @click="step--" theme="light">Previous</Button>
        <Button v-if="step <= categoriesLength + tabOffsetStart" @click="step++" :disabled="!shouldProceed(step)" theme="primary" class="px-6 py-2">Next</Button>
        <Button v-else @click="submitEvaluation" theme="primary" class="px-6 py-2">Submit</Button>
      </div>
    </template>
  </modal-window>
</template>

<script lang="ts" setup>
import { computed, onBeforeUnmount, PropType, readonly, ref, watch } from 'vue'
import ModalWindow from '../../ui/ModalWindow.vue'
import { ratings, CourseEvaluationEntry } from '@myuic-api/types'
import { useEvaluationMutation, useEvaluationQuery } from '../../../stores/evaluationStore'
import LoadingContainer from '../../ui/LoadingContainer.vue'
import Loader from '../../ui/Loader.vue'
import { TabGroup, Tab, TabList, TabPanels, TabPanel } from '@headlessui/vue'
import { showDialog } from '../../../composables/modal'
import Box from '../../ui/Box.vue'
import { notify } from 'notiwind'
import { useQueryClient } from '@tanstack/vue-query'
import IconDone from '~icons/ion/happy-outline';
import Button from '../../ui/Button.vue'
import { useLoadingFactory } from '../../../utils'

const emit = defineEmits(['close']);
const { courses } = defineProps({
  courses: {
    type: [Object, Array] as PropType<CourseEvaluationEntry[]>,
    required: true
  }
});

const panelRef = ref<typeof TabPanels>();
const step = ref(0);
const isOpen = ref(true);
const course = !Array.isArray(courses) ? courses : courses[0];
const isSingle = !Array.isArray(courses) ? true : courses.length == 1;
const shouldEvaluateAll = ref(isSingle);
const tabOffsetStart = isSingle ? 1 : 2;
const queryClient = useQueryClient();
const isDone = ref(false);

const {
  questionnaireQuery: { data, ...questionnaireQuery },
  idQueries
} = useEvaluationQuery(
  !Array.isArray(courses)
  ? [{classId: course.classID ?? course.code, classType: course.classType ?? '3'}]
  : courses.map(c => ({classId: c.classID ?? course.code, classType: c.classType ?? '3'})));
const isLoading = useLoadingFactory(questionnaireQuery);
const { mutateAsync, isLoading: isProcessing } = useEvaluationMutation();
const totalQuestionsCount = computed(() => {
  if (isLoading.value) {
    return 30;
  }
  return data.value?.categories.map(c =>
      c.questions.length).reduce((p,v) => p + v, 0);
});

const accQuestionIdxs = computed(() => {
  return data.value?.categories
    .map((_,i,a) => i == 0 ? 0 : a[i - 1].questions.length)
    .reduce<number[]>((p,v,i) => {
      p.push(i > 0 ? p[i - 1] + v : v);
      return p;
    }, []) ?? [];
});

const getQIndex = (cIndex: number, qIndex: number) => {
  const prevLen = cIndex >= 0 ? accQuestionIdxs.value[cIndex] : 0;
  const idx = prevLen + qIndex ?? 0;
  return idx;
}

const categoriesLength = computed(() => data.value?.categories.length ?? 5);

const shouldProceed = (catIdx: number) => {
  if (isLoading.value) return false;
  if (step.value < categoriesLength.value + tabOffsetStart) {
    return isCategoryHasAnswers(catIdx);
  }
  return isCommentsFilledUp.value;
}

const shouldShowButtons = computed(() => {
  if (isDone.value || isProcessing.value || isLoading.value) {
    return false;
  }
  return true;
});

const isQuestionAnswered = (idx: number, qi: number) => {
  const qIdx = getQIndex(idx, qi);
  if (qIdx >= ratingAnswers.value.length) {
    // set the rating to 0 if it's not yet set
    setRatingAnswers(qIdx, 0);
  }
  return ratingAnswers.value[qIdx] !== 0;
}

const isQuestionEqualsTo = (idx: number, qi: number, val: number) => {
  const qIdx = getQIndex(idx, qi);
  if (qIdx >= ratingAnswers.value.length) {
    return false;
  }
  return ratingAnswers.value[qIdx] === val;
}

const isCategoryHasAnswers = (catIdx: number) => {
  if (catIdx < tabOffsetStart) {
    return true;
  }

  const idx = catIdx - tabOffsetStart;
  return data.value?.categories[idx]
    .questions.every((_, qi) => isQuestionAnswered(idx, qi)) ?? false;
}

const isCommentsFilledUp = computed(() => {
  return comments.value.every(c => c.length !== 0);
});

const commentQuestions = readonly([
  'Comments'
]);

const handleModal = (newOpen: boolean) => {
  isOpen.value = newOpen;

  if (!newOpen)
    emit('close');
}

const warnUserOnClose = async () => {
  if (isDone.value || isProcessing.value) {
    return false;
  }

  const ans = await showDialog({
    title: 'Warning',
    content: 'Closing this will lose your progress. Would you like to proceed?',
    actions: [
      {
        label: 'Yes',
        theme: 'primary',
        answer: 'yes'
      },
      {
        label: 'No',
        theme: 'light',
        answer: 'no'
      }
    ],
  });

  return ans === 'yes';
}

// data
const ratingAnswers = ref<number[]>([]);
const setRatingAnswers = (idx: number, val: number) => {
  if (idx >= ratingAnswers.value.length) {
    for (let i = ratingAnswers.value.length; i <= idx; i++) {
      ratingAnswers.value.push(0);
    }
  }
  ratingAnswers.value[idx] = val;
}

const comments = ref<[string]>(['']);
const submitEvaluation = async () => {
  const ans = await showDialog({
    title: 'Confirmation',
    content: `By clicking "Confirm", you agree to the inputs of your evaluation for <b>${course.name}</b> is final.`,
    actions: [
      {
        label: 'Confirm',
        theme: 'primary',
        answer: 'confirm'
      },
      {
        label: 'Cancel',
        theme: 'light',
        answer: 'cancel'
      }
    ]
  });

  if (ans === 'confirm') {
    let successCount = 0;
    let msg = '';
    const toBeEvaluated = Array.isArray(courses) && shouldEvaluateAll.value ? courses.slice() : [course];
    const ratings = ratingAnswers.value.slice(0, totalQuestionsCount.value);
    for (const i of toBeEvaluated.keys()) {
      await mutateAsync({
        ratings,
        comments: comments.value,
        classID: idQueries[i].data!.classID!,
        classType: idQueries[i].data!.classType!,
        instructorID: idQueries[i].data!.instructorID!
      }, {
        onSuccess: ({ data }) => {
          successCount++
          msg = data.message;
        }
      });
    }
    if (import.meta.env.DEV) {
      console.log({toBeEvaluated, successCount});
    }
    if (successCount === toBeEvaluated.length) {
      notify({
        type: 'success',
        text: msg
      });
      isDone.value = true;
      setTimeout(() => handleModal(false), 2000);
      await queryClient.refetchQueries({
        exact: true,
        queryKey: ['evaluation']
      });
    }
  }
}

const unwatchScroll = watch(step, () => {
  panelRef.value?.$el.scrollTo({ top: 0 });
});

onBeforeUnmount(() => {
  idQueries.forEach(q => q.remove());
  questionnaireQuery.remove();
  unwatchScroll();
});
</script>

<style lang="postcss" scoped>
.steps-nav {
  @apply flex w-full flex-shrink-0 flex-row overflow-x-auto border-b dark:border-primary-600 md:w-1/4 md:flex-col md:overflow-visible md:border-b-0 md:border-r;
}

.steps-nav > div {
  @apply flex-shrink-0 md:w-full;
}

.tab-section-link {
  @apply h-full w-full whitespace-nowrap px-4 py-3 text-left text-sm font-semibold disabled:cursor-default disabled:text-zinc-300 enabled:hover:bg-zinc-100 dark:disabled:text-white dark:disabled:text-opacity-50 dark:enabled:hover:bg-primary-700 md:px-6 md:py-4 md:text-base;
}

.tab-section-link.is-selected, .steps-nav > div[aria-selected="true"] > .tab-section-link {
  @apply bg-primary-50 font-semibold text-primary-700 dark:bg-primary-700 dark:text-white;
}
</style>
