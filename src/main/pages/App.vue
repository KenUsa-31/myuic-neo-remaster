<template>
  <dashboard-scaffold container-class="page-container pb-28 pt-10 md:pb-10">
    <div class="surface-card py-12">
      <empty-state
        :icon="IconMegaphoneOutline"
        title="Coming soon"
        description="Online enrollment is not available in the app yet. Please use the official UIC enrollment channels for now." />
    </div>
  </dashboard-scaffold>
</template>

<script lang="ts" setup>
import DashboardScaffold from '../components/ui/DashboardScaffold.vue';
import EmptyState from '../components/ui/EmptyState.vue';
import IconMegaphoneOutline from '~icons/ion/megaphone-outline';
</script>
