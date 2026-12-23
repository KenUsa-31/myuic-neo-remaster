<template>
  <skeleton
      :custom-class="(attrs.class ? attrs.class.toString() : '') + ' rounded-full bg-zinc-200 dark:bg-primary-700'">
    <img
        @error="loadFallbackImage"
        :class="attrs.class ? attrs.class.toString() : ''"
        class="user-avatar rounded-full bg-primary-100 object-cover ring-1 ring-black/5 dark:bg-primary-700 dark:ring-white/10"
        :src="src ? src : fallbackSrc" :alt="alt"/>
  </skeleton>
</template>

<script lang="ts">
export default {
  inheritAttrs: false
}
</script>

<script setup lang="ts">
import Skeleton from './Skeleton.vue';
import {useAttrs} from "vue";

const attrs = useAttrs();

const props = defineProps({
  src: {
    type: String,
    required: true
  },
  fallbackSrc: {
    type: String,
    default: '/default_avatar.png'
  },
  alt: {
    type: String,
    default: ''
  }
});

function loadFallbackImage(evt: Event) {
  if (evt.target instanceof HTMLImageElement && evt.target.src !== props.fallbackSrc) {
    evt.target.src = props.fallbackSrc;
  }
}
</script>
