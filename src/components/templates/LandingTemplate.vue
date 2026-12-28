<template>
  <div class="landing-template">
    <div class="landing-template__content">
      <h1 class="landing-template__title" tabindex="-1">{{ title }}</h1>
      <p class="landing-template__intro">Kies een onderzoek of start bij een bekende bevinding.</p>
      <slot name="assessment" />
      <LandingMenuGrid
        :items="items"
        :icon-keys="iconKeys"
        :label="label"
        :secondary-heading="secondaryHeading"
        :prefetch-item="props.prefetchQuestionnaire ? prefetchItem : undefined"
        @prefetch-error="handlePrefetchError"
      >
        <template #primary="{ viewItem }">
          <MenuItem
            v-slot="{ hover, touch }"
            :to="questionnairePath(viewItem.id)"
            :name="viewItem.label"
            :artwork="viewItem.icon"
            :detail="details[viewItem.id]"
            :disabled="unavailableIds.includes(viewItem.id)"
            :hint="unavailableIds.includes(viewItem.id) ? 'Alleen voor behandelaars' : undefined"
          >
            <component
              :is="iconComponent(viewItem.icon)"
              v-if="iconComponent(viewItem.icon)"
              :hover="hover"
              :touch="touch"
            />
          </MenuItem>
        </template>

        <template #secondary="{ viewItem }">
          <router-link
            :to="questionnairePath(viewItem.id)"
            class="landing-template__secondary-link"
          >
            <Card class="landing-template__secondary-tile" variant="outlined">
              <Icon name="arrow-right" class="secondary-arrow" :size="17" />
              <span class="landing-template__secondary-title">{{ viewItem.label }}</span>
              <span class="landing-template__secondary-description">
                {{ viewItem.description }}
              </span>
            </Card>
          </router-link>
        </template>
      </LandingMenuGrid>
    </div>
  </div>
</template>

<script setup lang="ts">
import Icon from "../primitives/Icon.vue";
import type { Component } from "vue";
import {
  LandingMenuGrid,
  type BeslismodelLandingMenuSource,
  type BeslismodelLandingMenuViewItem,
} from "@moranje/beslismodel/vue";
import MenuItem from "../MenuItem.vue";
import Card from "../primitives/Card.vue";

const details: Record<string, string> = {
  "gezonde-vrouwen": "Anamnese toetsen",
  strip: "Testvelden aflezen",
  dipslide: "Groei op CLED-agar",
  sediment: "Microscopie",
  kweek: "Labuitslag duiden",
};

const props = withDefaults(
  defineProps<{
    items: readonly BeslismodelLandingMenuSource[];
    iconKeys: readonly string[];
    title: string;
    label: string;
    secondaryHeading?: string;
    unavailableIds?: readonly string[];
    questionnairePath: (id: string) => string;
    iconComponent: (icon: string | undefined) => Component | null;
    prefetchQuestionnaire?: (id: string) => void | Promise<void>;
  }>(),
  {
    secondaryHeading: "",
    unavailableIds: () => [],
    prefetchQuestionnaire: undefined,
  },
);

const emit = defineEmits<{
  prefetchError: [error: unknown, id: string];
}>();

const prefetchItem = (viewItem: BeslismodelLandingMenuViewItem): void | Promise<void> =>
  props.prefetchQuestionnaire?.(viewItem.id);

const handlePrefetchError = (error: unknown, viewItem: BeslismodelLandingMenuViewItem): void => {
  emit("prefetchError", error, viewItem.id);
};
</script>

<style scoped>
.landing-template {
  padding: clamp(1.35rem, 4.2vh, 3rem) var(--spacing-lg) var(--spacing-xl);
}
.landing-template__content {
  --landing-tile-size: clamp(16rem, 18vw, 20rem);
  --grid-gap: clamp(1rem, 1.65vw, 1.5rem);
  max-width: min(
    var(--layout-content-max-width),
    calc(3 * var(--landing-tile-size) + 2 * var(--grid-gap))
  );
  margin: 0 auto;
  container: landing / inline-size;
}
.landing-template__title {
  margin: 0;
  font: var(--md-sys-typescale-headline-medium);
  font-size: clamp(1.55rem, 4.6cqi, 2.25rem);
  line-height: 1.16;
  font-weight: 640;
  letter-spacing: -0.045em;
  text-wrap: balance;
}
.landing-template__intro {
  margin: var(--spacing-sm) 0 clamp(1.25rem, 3vh, 2rem);
  font: var(--md-sys-typescale-body-large);
  color: var(--md-sys-color-on-surface-variant);
  text-wrap: pretty;
}
:deep(.bm-landing-menu-grid) {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  /* Reserve the first square tile row even if a shortcut wraps onto two lines. */
  grid-template-rows: calc((100cqi - 2 * var(--grid-gap)) / 3) auto;
  gap: var(--grid-gap);
}
:deep(.bm-landing-menu-grid__primary) {
  display: grid;
  grid-column: 1/-1;
  grid-row: 1/3;
  /* Desktop invariant: five primary flows render as 2 rows x 3 columns. */
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: var(--grid-gap);
}
:deep(.bm-landing-menu-grid__primary-item) {
  inline-size: 100%;
  max-inline-size: var(--landing-tile-size);
  aspect-ratio: 1 / 1;
  overflow: hidden;
  border-radius: var(--md-sys-shape-corner-large);
  box-shadow: var(--panel-shadow);
  transition:
    transform 0.35s var(--motion-easing-out),
    box-shadow 0.35s var(--motion-easing-out);
}
:deep(.bm-landing-menu-grid__primary-item > *) {
  inline-size: 100%;
  block-size: 100%;
}
@media (hover: hover) and (prefers-reduced-motion: no-preference) {
  :deep(.bm-landing-menu-grid__primary-item:has(:enabled:hover)) {
    transform: translateY(-2px);
    box-shadow: var(--panel-raised);
  }
}
:deep(.bm-landing-menu-grid__primary-item:has(:enabled:active)) {
  transform: scale(0.982);
  transition-duration: var(--motion-duration-press);
}
:deep(.bm-landing-menu-grid__secondary) {
  z-index: 1;
  grid-column: 3;
  grid-row: 2;
  display: flex;
  flex-direction: column;
  justify-content: center;
  gap: var(--spacing-sm);
}
:deep(.bm-landing-menu-grid__secondary-heading) {
  margin: 0 0 var(--spacing-xs);
  color: var(--md-sys-color-on-surface);
  font: var(--md-sys-typescale-title-medium);
  font-weight: 650;
  letter-spacing: -0.02em;
}
:deep(.bm-landing-menu-grid__secondary-items) {
  display: grid;
  grid-template-rows: repeat(3, auto);
  gap: var(--spacing-sm);
  flex: 1;
}
.landing-template__secondary-link {
  display: block;
  color: inherit;
  text-decoration: none;
  height: 100%;
  border-radius: var(--md-sys-shape-corner-medium);
}
.landing-template__secondary-tile {
  display: grid;
  grid-template-columns: minmax(0, 1fr) auto;
  align-content: center;
  align-items: center;
  column-gap: var(--spacing-sm);
  block-size: 100%;
  transition:
    background-color 0.2s ease,
    transform 0.2s ease;
}
.landing-template__secondary-tile.card--outlined {
  background-color: var(--panel-surface);
  border-color: var(--panel-line);
  padding-block: var(--spacing-sm);
}
.secondary-arrow {
  grid-column: 2;
  grid-row: 1/3;
  color: var(--md-sys-color-primary);
  transition: transform 0.3s var(--motion-easing-out);
}
.landing-template__secondary-link:is(:hover, :focus-visible) .secondary-arrow {
  transform: translateX(3px);
}
.landing-template__secondary-link:hover .landing-template__secondary-tile {
  background-color: color-mix(in srgb, var(--md-sys-color-primary) 6%, var(--panel-surface));
}
.landing-template__secondary-link:active .landing-template__secondary-tile {
  transform: scale(0.985);
}
.landing-template__secondary-title {
  font: var(--md-sys-typescale-title-medium);
  font-weight: 620;
  letter-spacing: -0.02em;
}
.landing-template__secondary-description {
  color: var(--md-sys-color-on-surface-variant);
  font: var(--md-sys-typescale-body-small);
}
@container landing (max-width: 44rem) {
  :deep(.bm-landing-menu-grid) {
    display: block;
  }
  :deep(.bm-landing-menu-grid__primary) {
    --landing-tile-size: 100%;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: var(--spacing-md);
  }
  :deep(.bm-landing-menu-grid__primary-item) {
    aspect-ratio: 1.12;
    min-height: 11.5rem;
  }
  :deep(.bm-landing-menu-grid__primary-item:last-child:nth-child(odd)) {
    grid-column: 1/-1;
    aspect-ratio: auto;
    min-height: 0;
  }
  :deep(.bm-landing-menu-grid__primary-item:last-child:nth-child(odd) .menu-item) {
    flex-direction: row;
    align-items: center;
  }
  :deep(.bm-landing-menu-grid__primary-item:last-child:nth-child(odd) .menu-image) {
    height: 6.25rem;
    flex: 0 0 34%;
  }
  :deep(.bm-landing-menu-grid__primary-item:last-child:nth-child(odd) .menu-text) {
    flex: 1;
  }
  :deep(.bm-landing-menu-grid__primary-item:last-child:nth-child(odd) .menu-arrow) {
    display: block;
    grid-column: 2;
    grid-row: 1/3;
  }
  :deep(.bm-landing-menu-grid__secondary) {
    margin-top: var(--spacing-lg);
  }
  :deep(.bm-landing-menu-grid__secondary-items) {
    grid-template-rows: auto;
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }
}
@container landing (max-width: 37.5rem) {
  :deep(.bm-landing-menu-grid__secondary-items) {
    grid-template-columns: 1fr;
  }
  :deep(.bm-landing-menu-grid__primary-item) {
    aspect-ratio: 0.96;
    min-height: 10.4rem;
    border-radius: var(--md-sys-shape-corner-large);
  }
  .landing-template__intro {
    font: var(--md-sys-typescale-body-medium);
  }
}
@media (max-width: 480px) {
  .landing-template {
    padding-inline: var(--spacing-md);
  }
}
@media (prefers-reduced-motion: reduce) {
  :deep(.bm-landing-menu-grid__primary-item:has(:enabled:active)),
  .landing-template__secondary-link:active .landing-template__secondary-tile,
  .landing-template__secondary-link:is(:hover, :focus-visible) .secondary-arrow {
    transform: none;
  }
}
</style>
