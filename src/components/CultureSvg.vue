<script setup lang="ts">
import LabPaint from "./LabPaint.vue";
defineProps<{ hover?: boolean; touch?: boolean }>();
const colonies = [
  [60, 86, 2],
  [70, 77, 2.4],
  [67, 90, 1],
  [76, 93, 2.4],
  [88, 76, 1.3],
  [90, 89, 2],
  [97, 94, 1.2],
  [104, 81, 1.4],
  [110, 89, 2.3],
  [120, 98, 1.6],
  [137, 86, 1.8],
  [142, 95, 2],
  [157, 88, 1.2],
  [162, 83, 2.3],
  [86, 100, 1.4],
  [110, 103, 1.5],
  [129, 80, 1.6],
  [55, 81, 0.9],
  [81, 85, 1.4],
  [94, 82, 1],
  [103, 87, 1.5],
  [116, 85, 1],
  [138, 76, 1.3],
  [151, 80, 1.4],
  [132, 96, 1.7],
  [127, 92, 1],
  [149, 90, 1.4],
  [101, 99, 0.9],
];
</script>
<template>
  <svg
    viewBox="0 0 220 156"
    aria-hidden="true"
    focusable="false"
    class="lab-art"
    data-plate="culture"
    :class="{ engaged: hover || touch }"
    fill="none"
    stroke="var(--ink)"
    stroke-width="1.25"
    stroke-linecap="round"
    stroke-linejoin="round"
  >
    <LabPaint id="culture" />

    <g transform="rotate(-9 110 86)">
      <path d="M35 83V103A75 32 0 0 0 185 103V83" fill="url(#culture-glass)" />
      <ellipse cx="110" cy="83" rx="75" ry="32" fill="url(#culture-wash)" />
      <ellipse cx="110" cy="85" rx="69" ry="26.5" fill="var(--agar)" fill-opacity=".78" />
      <path
        d="M39 96C48 140 172 142 181 96M36 88C38 133 182 133 184 88"
        stroke-width=".7"
        stroke="var(--muted)"
      />
      <g stroke="var(--cream)" opacity=".64" stroke-width="1.3">
        <path d="M56 78L88 91L61 75L99 89L71 72L108 86L81 69L120 84L92 67L127 80L103 65L136 76" />
        <path d="M117 66L151 84L125 70L155 89L135 75L154 94L137 84L146 99" />
        <path d="M145 95L116 104L140 92L107 103L129 92L96 102L118 91L86 99" />
      </g>
      <ellipse
        v-for="(pt, i) in colonies"
        :key="i"
        :cx="pt[0]"
        :cy="pt[1]"
        :rx="pt[2]"
        :ry="pt[2] * 0.65"
        stroke-width=".62"
        :fill="i % 3 ? 'var(--cream)' : 'var(--ochre)'"
      />
      <g class="lid">
        <path
          d="M32 54V65A78 32 0 0 0 188 65V54"
          fill="url(#culture-glass)"
          fill-opacity=".68"
          stroke="var(--muted)"
        />
        <ellipse
          cx="110"
          cy="54"
          rx="78"
          ry="32"
          fill="url(#culture-glass)"
          fill-opacity=".5"
          stroke-width="1.1"
        />
        <ellipse cx="110" cy="54" rx="74" ry="29" stroke="var(--muted)" stroke-width=".68" />
        <path
          d="M43 52C51 32 106 23 141 32M38 66Q54 93 118 93"
          stroke="var(--paper)"
          stroke-width="2"
        />
        <path d="M157 79V88M160 78V87M163 77V86" stroke-width=".7" />
      </g>
    </g>
  </svg>
</template>
<style scoped>
@media (prefers-reduced-motion: no-preference) {
  .lid {
    transition: transform 0.7s var(--motion-easing-out);
    transform-origin: 40px 60px;
  }
  .engaged .lid {
    transform: translate(-4px, -6px) rotate(-3deg);
  }
}
</style>
