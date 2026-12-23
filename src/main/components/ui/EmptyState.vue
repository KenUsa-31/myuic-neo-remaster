<template>
    <div class="flex flex-col items-center justify-center px-4 py-8 text-center">
        <slot name="icon">
            <div class="flex h-14 w-14 items-center justify-center rounded-2xl border border-zinc-200/80 bg-zinc-50 dark:border-primary-700 dark:bg-primary-850">
                <component
                    :is="icon"
                    aria-hidden="true"
                    class="h-7 w-7 text-zinc-400 dark:text-primary-200" />
            </div>
        </slot>

        <h2 class="mt-4 text-base font-semibold text-zinc-800 dark:text-white">
            {{ title }}
        </h2>

        <p v-if="description" class="mt-1 max-w-sm text-sm leading-relaxed text-zinc-500 dark:text-primary-200">
            {{ description }}
        </p>

        <div v-if="!!$slots.actions" class="mt-4">
            <slot name="actions"></slot>
        </div>
    </div>
</template>

<script lang="ts" setup>
import { FunctionalComponent, PropType } from 'vue';

defineProps({
    title: {
        type: String,
        required: true
    },
    icon: {
        type: Object as PropType<FunctionalComponent>
    },
    description: {
        type: String
    }
});
</script>
