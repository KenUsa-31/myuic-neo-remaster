<template>
  <dashboard-scaffold title="Settings" container-class="page-container pb-28 pt-4 md:pb-10">
    <div class="mx-auto max-w-2xl">
      <router-view></router-view>
    </div>
  </dashboard-scaffold>
</template>

<script lang="ts" setup>
import DashboardScaffold from '../../main/components/ui/DashboardScaffold.vue';
</script>
