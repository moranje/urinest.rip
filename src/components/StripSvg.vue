<script setup lang="ts">
import LabPaint from "./LabPaint.vue";
defineProps<{ hover?: boolean; touch?: boolean }>();
const fields = [
  "slate",
  "ochre",
  "sand",
  "olive",
  "lichen",
  "aqua",
  "accent",
  "mauve",
  "clay",
  "steel",
];
</script>
<template>
  <svg
    viewBox="0 0 220 156"
    aria-hidden="true"
    focusable="false"
    class="lab-art"
    :class="{ engaged: hover || touch }"
    fill="none"
    stroke="var(--ink)"
    stroke-width="1.25"
    stroke-linecap="round"
    stroke-linejoin="round"
  >
    <LabPaint id="strip" />

    <g transform="translate(107 75) rotate(-35)">
      <g transform="translate(-94 -11)">
        <path d="M0 19L4 23H188L191 19Z" fill="var(--steel)" stroke-width="1" />
        <rect width="191" height="19" rx="1" fill="url(#strip-wash)" />
        <path d="M132 3H187V16H132" stroke-width=".6" stroke="var(--muted)" />
        <g
          v-for="(color, i) in fields"
          :key="color"
          :transform="'translate(' + (5 + i * 12.5) + ' 3)'"
        >
          <path d="M0 12L2 14H11V2L9 0" fill="var(--steel)" stroke-width=".5" />
          <rect
            class="field"
            width="9.5"
            height="12"
            :style="{ transitionDelay: i * 26 + 'ms' }"
            :fill="'var(--' + color + ')'"
            stroke-width=".5"
          />
          <path d="M1 1H8" stroke="var(--paper)" stroke-width=".7" opacity=".55" />
        </g>
        <path d="M144 9.5H171M150 6L144 9.5L150 13" stroke="var(--muted)" stroke-width=".85" />
      </g>
      <g transform="translate(-93 27)" stroke-width=".65" stroke="var(--muted)">
        <path d="M0 0H182M0 -3V4M182 -3V4" />
        <path v-for="i in 35" :key="i" :d="'M' + i * 5 + ' 0v' + (i % 5 === 0 ? 5 : 2)" />
      </g>
      <g class="read" stroke="var(--accent)" stroke-width="1.2" transform="translate(-91 -23)">
        <path d="M0 0H14M7 0V6M0 45H14M7 45V39" />
      </g>
    </g>
  </svg>
</template>
<style scoped>
@media (prefers-reduced-motion: no-preference) {
  .read {
    transition: translate 0.85s var(--motion-easing-standard);
    translate: 0;
  }
  .engaged .read {
    translate: 50px 0;
  }
  .field {
    transition: filter 0.33s ease;
  }
  .engaged .field {
    filter: saturate(1.38);
  }
}
</style>
