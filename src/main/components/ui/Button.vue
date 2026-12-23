<template>
    <component
        :is="as"
        class="button"
        :class="[`is-${theme}`, size && `is-${size}`, { 'with-icon': icon || withIcon }]">
        <slot>
            <template v-if="icon">
                <component :is="icon" aria-hidden="true" />
                <span v-if="text">{{ text }}</span>
            </template>
            <template v-else>
                {{ text }}
            </template>
        </slot>
    </component>
</template>

<script setup lang="ts">
import { FunctionalComponent, PropType } from 'vue';

defineProps({
    as: {
        type: String,
        default: 'button'
    },
    icon: {
        type: [Function, Object] as PropType<FunctionalComponent>
    },
    withIcon: {
        type: Boolean,
        default: false
    },
    text: {
        type: String
    },
    theme: {
        type: String as PropType<'light' | 'primary' | 'danger' | 'warning' | 'success' | 'info'>,
        validator: (input: string) => ['light', 'primary', 'danger', 'warning', 'success', 'info'].includes(input),
        default: 'light'
    },
    size: {
        type: String as PropType<'medium'>
    }
});
</script>

<style lang="postcss" scoped>
.button {
  @apply inline-flex min-h-[2.5rem] select-none items-center justify-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold transition duration-150 hover:-translate-y-px active:translate-y-0 active:scale-[0.99];
}

.button:disabled {
  @apply pointer-events-none opacity-50;
}

.button.is-medium {
  @apply px-6 py-3;
}

.button.with-icon > :deep(svg) {
  @apply h-4 w-4 flex-shrink-0;
}

.button.is-light {
  @apply border border-zinc-200 bg-white text-zinc-700 shadow-sm hover:border-zinc-300 hover:bg-zinc-50 dark:border-primary-600 dark:bg-primary-800 dark:text-primary-50 dark:hover:border-primary-500 dark:hover:bg-primary-700;
}

.button.is-primary {
  @apply border border-primary-500 bg-primary-500 text-white shadow-sm shadow-primary-500/20 hover:border-primary-600 hover:bg-primary-600;
}

.button.is-danger {
  @apply border border-danger-500 bg-danger-500 text-white shadow-sm shadow-danger-500/20 hover:border-danger-600 hover:bg-danger-600;
}

.button.is-warning {
  @apply border border-warning-200 bg-warning-50 text-warning-700 hover:bg-warning-100 dark:border-warning-700 dark:bg-warning-900 dark:text-warning-100 dark:hover:bg-warning-800;
}

.button.is-success {
  @apply border border-success-500 bg-success-500 text-white shadow-sm shadow-success-500/20 hover:border-success-600 hover:bg-success-600;
}

.button.is-info {
  @apply border border-info-500 bg-info-500 text-white shadow-sm shadow-info-500/20 hover:border-info-600 hover:bg-info-600;
}
</style>
