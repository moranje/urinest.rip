<script setup lang="ts">
import LabPaint from "./LabPaint.vue";
defineProps<{ hover?: boolean; touch?: boolean }>();
const colonies = [
  [-6, -27, 1.3],
  [2, -22, 2],
  [5, -26, 0.6],
  [-5, -15, 1],
  [0, -9, 0.8],
  [-4, -3, 1.8],
  [5, 4, 1.3],
  [7, 10, 0.7],
  [-6, 14, 1.4],
  [2, 18, 0.8],
  [-2, 21, 1],
  [-6, 30, 1],
  [4, 32, 1.7],
  [8, 43, 0.9],
  [-4, 43, 1.3],
];
</script>
<template>
  <svg
    viewBox="0 0 220 156"
    aria-hidden="true"
    focusable="false"
    class="lab-art"
    data-plate="dip"
    :class="{ engaged: hover || touch }"
    fill="none"
    stroke="var(--ink)"
    stroke-width="1.25"
    stroke-linecap="round"
    stroke-linejoin="round"
  >
    <LabPaint id="dip" />

    <g transform="translate(81 0)">
      <path d="M-21 26V119A21 21 0 0 0 21 119V26" fill="url(#dip-glass)" />
      <path
        d="M-17 84V119A17 17 0 0 0 17 119V84Q0 90 -17 84Z"
        fill="var(--sand)"
        fill-opacity=".7"
        stroke="var(--ochre)"
        stroke-width=".8"
      />
      <ellipse cy="84" rx="17" ry="3" fill="var(--sand)" stroke="var(--ochre)" stroke-width=".8" />
      <path d="M-17 32V118Q-17 129 -7 134M-14 40V67" stroke="var(--paper)" stroke-width="2" />
      <path d="M16 33V73M16 94V119Q16 125 11 130" stroke-width=".7" stroke="var(--muted)" />
      <ellipse cy="26" rx="22.5" ry="4" fill="url(#dip-wash)" />
      <ellipse cy="26" rx="18" ry="2.1" stroke-width=".65" />
      <path
        v-for="i in 4"
        :key="i"
        :d="'M-21 ' + (30 + 3 * i) + 'q21 4 42 -2'"
        stroke-width=".75"
      />
      <path
        v-for="i in 11"
        :key="i"
        :d="'M-2 ' + (44 + 5 * i) + 'h' + (i % 5 === 0 ? 10 : 5)"
        stroke-width=".75"
      />
    </g>
    <g transform="translate(139 79) rotate(12)">
      <g class="paddle">
        <path d="M-17-44V54L-14 58H14L17 54V-44Z" fill="url(#dip-wash)" />
        <rect
          x="-13"
          y="-35"
          width="26"
          height="87"
          rx="1"
          fill="var(--reagent)"
          fill-opacity=".9"
          stroke-width=".9"
        />
        <path d="M-10 48V-32H9" stroke="var(--paper)" opacity=".7" />
        <path d="M14-39V53L12 56" stroke="var(--muted)" stroke-width=".8" />
        <circle
          v-for="(pt, i) in colonies"
          :key="i"
          :cx="pt[0]"
          :cy="pt[1]"
          :r="pt[2]"
          fill="var(--cream)"
          stroke-width=".4"
        />
        <path d="M-23 -61Q0 -64 23 -61V-42Q0 -39 -23 -42Z" fill="var(--enamel)" />
        <path
          v-for="i in 21"
          :key="i"
          :d="'M' + (-22 + 2 * i) + ' -59v15'"
          stroke="var(--paper)"
          opacity=".67"
          stroke-width=".72"
        />
        <path d="M-23-44Q0-41 23-44" />
      </g>
    </g>
  </svg>
</template>
<style scoped>
@media (prefers-reduced-motion: no-preference) {
  .paddle {
    transition: transform 0.65s var(--motion-easing-out);
  }
  .engaged .paddle {
    transform: translateY(-5px);
  }
}
</style>
