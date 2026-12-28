<script setup lang="ts">
import LabPaint from "./LabPaint.vue";
defineProps<{ hover?: boolean; touch?: boolean }>();
</script>
<template>
  <svg
    viewBox="0 0 220 156"
    aria-hidden="true"
    focusable="false"
    class="lab-art"
    data-plate="renal"
    :class="{ engaged: hover || touch }"
    fill="none"
    stroke="var(--ink)"
    stroke-width="1.25"
    stroke-linecap="round"
    stroke-linejoin="round"
  >
    <LabPaint id="renal" />

    <defs>
      <path
        id="renal-cortex"
        d="M88 39C94 24 83 11 67 15C51 19 43 33 42 49C41 65 48 78 61 80C71 82 82 75 78 66C76 60 71 60 73 53C75 46 85 48 88 39Z"
      />
    </defs>
    <g stroke-width="1" stroke="var(--muted)">
      <path
        d="M104 10V65Q103 72 92 85M110 10V67Q109 75 98 88M115 10V67Q117 76 126 86M121 10V64Q123 73 131 82"
      />
      <path d="M107 11V67Q107 72 95 86" stroke="var(--vein)" stroke-width="4" opacity=".78" />
      <path d="M118 11V66Q119 73 128 84" stroke="var(--artery)" stroke-width="4" opacity=".78" />
    </g>
    <g
      v-for="(mirror, i) in [
        'translate(0 6) rotate(5 67 45)',
        'translate(220 -3) scale(-1 1) rotate(2 67 45)',
      ]"
      :key="i"
      :transform="mirror"
    >
      <use href="#renal-cortex" fill="url(#renal-wash)" />
      <use href="#renal-cortex" stroke="none" fill="url(#renal-hatch)" opacity=".55" />
      <path
        d="M83 39C90 23 72 13 59 26C43 42 43 74 61 75Q74 76 72 67L67 54Q64 46 83 39Z"
        fill="var(--paper)"
        stroke-width=".85"
      />
      <g stroke="var(--muted)" stroke-width=".86" fill="var(--wash)" fill-opacity=".72">
        <path d="M68 26Q74 21 80 28L77 38L73 39Z" />
        <path d="M56 35Q59 28 64 28L69 40L66 43Z" />
        <path d="M51 46L54 39L64 46L62 50Z" />
        <path d="M50 58L50 51L63 53L64 57Z" />
        <path d="M56 69L52 63L64 59L66 62Z" />
        <path d="M62 72L67 64L69 69Q68 73 62 72Z" />
      </g>
      <path
        d="M77 38C75 45 67 44 66 49Q64 54 68 58L68 62M64 54L68 55M66 43L68 46M62 49L66 51"
        stroke="var(--muted)"
      />
      <path
        :d="i === 0 ? 'M70 52Q92 42 118 42' : 'M70 52Q90 43 102 44'"
        stroke="var(--artery)"
        stroke-width="2.6"
      />
      <path
        :d="i === 0 ? 'M70 55Q89 47 108 48' : 'M70 55Q92 48 113 49'"
        stroke="var(--vein)"
        stroke-width="2.6"
      />
      <path d="M68 52C94 58 79 82 92 102L102 119" stroke-width="3.8" stroke="var(--muted)" />
      <path d="M68 52C94 58 79 82 92 102L102 119" stroke-width="1.9" stroke="var(--paper)" />
      <path
        class="trace"
        opacity="0"
        d="M68 52C94 58 79 82 92 102L102 119"
        stroke="var(--accent)"
        stroke-width="2"
      />
    </g>
    <path
      d="M107 147L107 140C106 136 89 131 89 118C89 106 99 104 110 104C124 104 132 108 132 118C132 131 115 135 114 140V147"
      fill="url(#renal-wash)"
    />
    <path
      d="M92 121Q95 129 108 135M96 121Q98 127 108 132M128 121Q125 130 113 135M124 121Q122 127 113 132M99 117Q110 121 122 117"
      stroke-width=".8"
      stroke="var(--muted)"
    />
  </svg>
</template>
<style scoped>
@media (prefers-reduced-motion: no-preference) {
  .trace {
    stroke-dasharray: 12 110;
    stroke-dashoffset: 14;
    opacity: 0;
  }
  .engaged .trace {
    animation: trace-flow 1.4s ease-in-out;
  }
  @keyframes trace-flow {
    0%,
    100% {
      opacity: 0;
    }
    25%,
    72% {
      opacity: 0.9;
    }
    to {
      stroke-dashoffset: -82;
    }
  }
}
</style>
