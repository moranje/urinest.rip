<template>
  <header class="app-header">
    <div class="header-content">
      <router-link
        to="/"
        class="app-title-link"
        :aria-current="isLandingActive ? 'page' : undefined"
        aria-label="Home"
      >
        <LogoSvg :size="28" :animate="dropletAnimate" />
      </router-link>

      <nav class="header-actions" aria-label="Hoofdnavigatie">
        <RoleToggle />
        <IconButton
          to="/over"
          :aria-current="isAboutActive ? 'page' : undefined"
          icon="info-circle"
          size="md"
          title="Over"
          aria-label="Over deze beslishulp"
        />
        <IconButton
          :to="isAuthenticated ? '/admin/logs' : '/admin/login'"
          :aria-current="isAdminActive ? 'page' : undefined"
          icon="settings"
          size="md"
          title="Admin"
          aria-label="Admin"
        />
      </nav>
    </div>
  </header>
</template>

<script setup lang="ts">
import { computed } from "vue";
import { storeToRefs } from "pinia";
import { useRoute } from "vue-router";
import RoleToggle from "../RoleToggle.vue";
import LogoSvg from "../LogoSvg.vue";
import IconButton from "../primitives/IconButton.vue";
import { useAuthStore } from "../../store/authStore";

defineProps<{
  dropletAnimate?: boolean;
}>();

const { isAuthenticated } = storeToRefs(useAuthStore());
const route = useRoute();

const isLandingActive = computed(() => route.path === "/");
const isAboutActive = computed(() => route.path === "/over");
const isAdminActive = computed(() => route.path.startsWith("/admin"));
</script>

<style scoped>
.app-header {
  min-height: calc(var(--layout-header-height) + 0.75rem);
  display: flex;
  align-items: center;
  position: sticky;
  top: 0;
  z-index: var(--z-header);
  padding: 0 var(--spacing-md);
  background-color: var(--panel-surface);
  box-shadow: 0 1px 0 var(--panel-line);
  color: var(--md-sys-color-on-surface);
}

.header-content {
  width: 100%;
  max-width: min(
    var(--layout-content-max-width),
    calc(3 * clamp(16rem, 18vw, 20rem) + 2 * clamp(1rem, 1.65vw, 1.5rem))
  );
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin: 0 auto;
}

.header-actions {
  display: flex;
  align-items: center;
  gap: var(--spacing-sm);
}

.app-title-link {
  display: flex;
  align-items: center;
  min-inline-size: 0;
  min-height: var(--min-touch-target);
  padding: 0;
  color: inherit;
  text-decoration: none;
  text-underline-offset: 0.35em;
}

.app-title-link:hover {
  text-decoration: underline;
  text-decoration-thickness: 1px;
  text-decoration-color: var(--md-sys-color-primary);
}

.app-title-link:focus-visible {
  outline: 2px solid var(--md-sys-color-primary);
  outline-offset: var(--spacing-xs);
}

.header-actions :deep(.segmented-control) {
  --segmented-control-indicator-color: var(--md-sys-color-primary);
  --segmented-control-active-color: var(--md-sys-color-on-primary);
  --segmented-control-indicator-border-color: transparent;
  border-color: var(--panel-line);
  background: var(--canvas);
}
.header-actions :deep(.segmented-control__text) {
  font-weight: 590;
}
@media (max-width: 599.98px) {
  .app-header {
    min-height: 3.85rem;
  }
  .header-content {
    gap: var(--spacing-xs);
  }
  .app-title-link :deep(svg) {
    max-inline-size: 100%;
    block-size: auto;
  }
  .header-actions {
    gap: 0;
    flex-shrink: 0;
  }
  .header-actions :deep(.segmented-control) {
    --segmented-control-segment-min: max(var(--min-touch-target), 3.75rem);
  }
  .app-header {
    padding: 0 var(--spacing-sm);
  }
}
.header-actions :deep(a[aria-current="page"]) {
  background-color: var(--md-sys-color-primary-container);
  color: var(--md-sys-color-on-primary-container);
}
@media (prefers-reduced-motion: no-preference) and (hover: hover) {
  .header-actions :deep(a svg) {
    transition: transform var(--motion-duration-long) var(--motion-easing-out);
  }
  .header-actions :deep(a[aria-label="Admin"]:is(:hover, :focus-visible) svg) {
    transform: rotate(30deg);
  }
}
</style>
