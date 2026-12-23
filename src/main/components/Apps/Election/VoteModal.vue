<template>
  <modal-window
    title="Student Council Election"
    v-model:open="isOpen"
    content-class="px-5 py-4"
    modal-class="max-w-2xl w-full">
    <empty-state
      :icon="IconBallot"
      title="Voting isn't open yet"
      description="Candidate selection and ballot submission will be available here once the voting period begins." />
  </modal-window>
</template>

<script lang="ts" setup>
import { ref } from 'vue';
import ModalWindow from '../../ui/ModalWindow.vue';
import EmptyState from '../../ui/EmptyState.vue';
import IconBallot from '~icons/ion/checkbox-outline';

const isOpen = ref(false);
const open = () => {
  isOpen.value = true;
};

defineExpose({ open });
</script>
