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
    data-plate="scope"
    :class="{ engaged: hover || touch }"
    fill="none"
    stroke="var(--ink)"
    stroke-width="1.25"
    stroke-linecap="round"
    stroke-linejoin="round"
  >
    <LabPaint id="scope" />

    <path d="M75 132H159L169 140V144H55V140L65 132Z" fill="url(#scope-wash)" />
    <path d="M56 140H168M62 145H77M145 145H162" />
    <path d="M77 130V124H105V130M82 124V118H100V124" fill="var(--steel)" />
    <path d="M81 121H102" stroke="var(--muted)" />
    <path
      d="M122 44C177 59 173 110 147 132H118L125 124C151 104 149 73 113 61Z"
      fill="url(#scope-wash)"
    />
    <path
      d="M125 48C175 63 167 109 145 129H136C156 104 163 73 125 48Z"
      fill="url(#scope-hatch)"
      stroke-width=".7"
    />
    <path d="M127 122H151M135 115H153" stroke-width=".75" stroke="var(--muted)" />
    <path d="M113 100H138V113H113Z" fill="var(--steel)" />
    <path d="M53 98H131V102H53Z" fill="var(--enamel)" />
    <path d="M84 103H100V109H84ZM87 109V112H97V109" fill="url(#scope-glass)" />
    <path d="M65 95H109M74 98L78 91H84" stroke="var(--muted)" />
    <path d="M105 67L90 95" stroke="var(--accent)" stroke-width=".9" stroke-dasharray="2 3" />
    <g class="objective">
      <g transform="translate(103 52) rotate(34)">
        <rect x="-7" y="-49" width="14" height="27" fill="url(#scope-glass)" />
        <rect x="-9" y="-50" width="18" height="9" fill="var(--ink)" />
        <path d="M-9-43H9" stroke="var(--paper)" stroke-width=".75" />
        <rect x="-10" y="-28" width="20" height="7" fill="url(#scope-glass)" />
        <rect x="-14" y="-22" width="28" height="40" rx="1" fill="url(#scope-wash)" />
        <path d="M7-20H12V15H7Z" fill="url(#scope-hatch)" stroke="none" />
        <path d="M-14-17H14M-14 12H14M-14 15H14" stroke-width=".8" />
        <path d="M-11-12V4M-8-12V-2" stroke="var(--muted)" stroke-width=".75" />
        <rect x="-18" y="18" width="36" height="5" rx="1" fill="var(--enamel)" />
        <g
          v-for="(len, i) in [13, 21, 15]"
          :key="i"
          :transform="'translate(' + (i * 12 - 12) + ' 24)'"
        >
          <path
            :d="'M-4 0H4V' + (len - 4) + 'L2 ' + len + 'H-2L-4 ' + (len - 4) + 'Z'"
            fill="url(#scope-glass)"
          />
          <path d="M-4 3H4V6H-4Z" fill="var(--brass)" stroke-width=".75" />
        </g>
      </g>
    </g>
    <circle cx="124" cy="54" r="13" fill="url(#scope-wash)" />
    <circle
      cx="124"
      cy="54"
      r="10"
      stroke="var(--muted)"
      stroke-dasharray=".9 1.8"
      stroke-width="2.8"
    />
    <circle cx="124" cy="54" r="7" fill="var(--brass)" />
    <path class="wheel" d="M124 49V54" stroke="var(--paper)" stroke-width="1.5" />
    <circle cx="143" cy="97" r="8" fill="url(#scope-wash)" />
    <circle cx="143" cy="97" r="5" fill="url(#scope-hatch)" />
  </svg>
</template>
<style scoped>
@media (prefers-reduced-motion: no-preference) {
  .objective,
  .wheel {
    transition: transform 0.65s var(--motion-easing-out);
  }
  .wheel {
    transform-origin: 124px 54px;
  }
  .engaged .wheel {
    transform: rotate(95deg);
  }
  .engaged .objective {
    transform: translate(-1px, 2px);
  }
}
</style>
