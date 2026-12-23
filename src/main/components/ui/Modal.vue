<template>
  <teleport to="body">
    <transition name="modal-overlay" @enter="showModal = true">
      <div
        ref="dialogRoot"
        v-if="open"
        role="dialog"
        aria-modal="true"
        :aria-label="title || 'Dialog'"
        tabindex="-1"
        class="fixed inset-0 z-50 flex items-center justify-center bg-zinc-950/50 p-4 backdrop-blur-sm focus:outline-none"
        @click.self="partiallyCloseModal">
        <transition name="modal" @after-leave="closeModal">
          <box v-if="showModal" class="flex max-h-[calc(100dvh-2rem)] flex-col !shadow-2xl" :class="modalClass" no-padding>
            <div class="px-5">
              <div class="relative flex items-center justify-center border-b border-zinc-200/80 py-4 dark:border-primary-700">
                <h2 class="overflow-hidden text-ellipsis whitespace-nowrap px-10 text-center text-lg font-bold tracking-tight text-zinc-900 dark:text-white">{{ title }}</h2>
                <button
                  type="button"
                  aria-label="Close dialog"
                  @click="partiallyCloseModal"
                  class="absolute right-0 inline-flex h-9 w-9 items-center justify-center rounded-xl bg-zinc-100 text-zinc-600 transition-colors hover:bg-zinc-200 hover:text-zinc-900 dark:bg-primary-700 dark:text-primary-100 dark:hover:bg-primary-600 dark:hover:text-white">
                  <icon-close aria-hidden="true" class="h-5 w-5" />
                </button>
              </div>
            </div>
            <div class="w-full flex-1 overflow-y-auto" :class="contentClass">
              <slot></slot>
            </div>
            <div v-if="isSlotVisible($slots.footer)" class="rounded-b-2xl border-t border-zinc-200/80 bg-zinc-50/70 dark:border-primary-700 dark:bg-primary-850/50" :class="footerClass">
              <slot name="footer"></slot>
            </div>
          </box>
        </transition>
      </div>
    </transition>
  </teleport>
</template>

<script lang="ts" setup>
import Box from './Box.vue';
import IconClose from '~icons/ion/close';
import { isSlotVisible } from '../../utils';
import { computed, onBeforeUnmount, onMounted, ref } from 'vue';
import { useFocusTrap } from '../../composables/focusTrap';
import { useModal } from '../../composables/modal';

const emit = defineEmits(['update:open']);
const props = defineProps({
  mId: {
    type: Number
  },
  title: {
    type: String,
  },
  open: {
    type: Boolean
  },
  contentClass: {
    type: String,
    default: 'px-6 pb-4'
  },
  footerClass: {
    type: String,
    default: 'px-5 py-4'
  },
  modalClass: {
    type: String,
    default: 'max-w-xl w-11/12 md:w-full'
  }
});

const showModal = ref(false);
const dialogRoot = ref<HTMLElement | null>(null);
const partiallyCloseModal = () => { showModal.value = false }

const { closeModal, unsubscribe } = useModal(
  computed(() => props.open),
  (o) => emit('update:open', o),
  props.mId
);

useFocusTrap(dialogRoot, () => props.open && showModal.value, partiallyCloseModal);

onMounted(() => {
  showModal.value = props.open;
});

onBeforeUnmount(unsubscribe);
</script>

<style scoped>
.modal-overlay-enter-active,
.modal-overlay-leave-active {
  transition: opacity 0.25s ease;
}

.modal-overlay-enter-from,
.modal-overlay-leave-to {
  opacity: 0;
}

@keyframes bottomToCenter {
    0% {
        opacity: 0;
        transform: translateY(20%);
    }
    100% {
        opacity: 1;
        transform: translateY(0%);
    }
}

@keyframes centerToTop {
    0% {
        opacity: 1;
        transform: translateY(0%);
    }
    100% {
        opacity: 0;
        transform: translateY(-10%);
    }
}

.modal-enter-active {
  animation: bottomToCenter 150ms ease;
}

.modal-leave-active {
  animation: centerToTop 150ms ease;
}


.modal-enter-from {
  opacity: 0;
  transform: translateY(20%);
}

.modal-leave-to {
  opacity: 0;
  transform: translateY(-10%);
}
</style>
