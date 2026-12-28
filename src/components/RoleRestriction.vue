<template>
  <div class="role-restriction">
    <Notice title="Alleen voor behandelaars" title-tag="h1" variant="info" role="status">
      <p>In de triagerol zijn behandelvragen en behandeladviezen afgeschermd.</p>
      <RouterLink to="/">Terug naar het overzicht</RouterLink>
    </Notice>
  </div>
</template>

<script setup lang="ts">
import Notice from "./molecules/Notice.vue";
</script>

<style scoped>
.role-restriction {
  max-width: var(--layout-content-max-width);
  margin: var(--spacing-lg) auto;
  padding-inline: var(--spacing-md);
}
</style>
