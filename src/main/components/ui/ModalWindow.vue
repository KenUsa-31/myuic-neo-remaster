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
        class="fixed inset-0 z-50 flex items-center justify-center bg-zinc-950/50 backdrop-blur-sm focus:outline-none"
        @click.self="partiallyCloseModal">
        <transition name="modal-window" @after-leave="closeModal">
          <box v-if="showModal" class="flex h-[100dvh] max-h-[100dvh] w-screen flex-col !rounded-none !shadow-2xl md:h-auto md:max-h-[calc(100dvh-3rem)] md:w-full md:!rounded-2xl" :class="modalClass" no-padding>
            <div class="md:px-5" style="padding-top: var(--safe-area-inset-top);">
              <div class="relative flex items-center border-b border-zinc-200/80 py-3 dark:border-primary-700 md:justify-center md:py-4">
                <slot name="customTitle" :closeModal="partiallyCloseModal">
                  <div class="mx-auto overflow-hidden text-ellipsis whitespace-nowrap px-12 text-center md:px-14">
                    <h2 class="text-lg font-bold tracking-tight text-zinc-900 dark:text-white">{{ title }}</h2>
                    <h3 v-if="subtitle" class="text-sm text-zinc-500 dark:text-primary-200">{{ subtitle }}</h3>
                  </div>
                  <button
                    type="button"
                    aria-label="Close dialog"
                    @click="partiallyCloseModal"
                    class="absolute left-2 inline-flex h-9 w-9 items-center justify-center rounded-xl text-zinc-600 transition-colors hover:bg-zinc-100 hover:text-zinc-900 dark:text-primary-100 dark:hover:bg-primary-700 dark:hover:text-white md:left-[unset] md:right-0 md:bg-zinc-100 md:dark:bg-primary-700">
                    <icon-back aria-hidden="true" class="block h-5 w-5 md:hidden" />
                    <icon-close aria-hidden="true" class="hidden h-5 w-5 md:block" />
                  </button>
                </slot>
              </div>
            </div>
            <div class="w-full flex-1 overflow-auto" :class="contentClass">
              <slot></slot>
            </div>
            <div v-if="isSlotVisible($slots.footer)" class="border-t border-zinc-200/80 bg-zinc-50/70 dark:border-primary-700 dark:bg-primary-850/50 md:rounded-b-2xl" :class="footerClass">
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
import IconBack from '~icons/ion/chevron-left';
import { isSlotVisible } from '../../utils';
import { computed, onBeforeUnmount, ref, onMounted, PropType } from 'vue';
import { useFocusTrap } from '../../composables/focusTrap';
import { useModal } from '../../composables/modal';

const showModal = ref(false);
const dialogRoot = ref<HTMLElement | null>(null);
const emit = defineEmits(['update:open']);
const props = defineProps({
  title: {
    type: String,
  },
  subtitle: {
    type: String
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
    default: 'px-4 py-3 md:px-5'
  },
  modalClass: {
    type: String,
    default: 'md:max-w-xl w-full'
  },
  shouldClose: {
    type: Function as PropType<() => Promise<boolean>>,
    default: () => Promise.resolve(true)
  }
});

const partiallyCloseModal = () => {
  props.shouldClose()
    .then(result => {
      if (result)
        showModal.value = false;
    });
}

const { closeModal, unsubscribe } = useModal(
  computed(() => props.open),
  (o) => emit('update:open', o)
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

@keyframes zoomIn {
    0% {
        opacity: 0;
        transform: scale(90%);
    }
    100% {
        opacity: 1;
        transform: scale(100%);
    }
}

.modal-window-enter-active {
  animation: zoomIn 150ms ease;
}

.modal-window-leave-active {
  animation: zoomIn 100ms ease reverse;
}

.modal-window-enter-from,
.modal-window-leave-to {
  opacity: 0;
  transform: scale(90%);
}
</style>
