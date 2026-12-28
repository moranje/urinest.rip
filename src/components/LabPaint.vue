<template>
  <defs>
    <linearGradient :id="id + '-glass'">
      <stop stop-color="var(--steel)" stop-opacity=".6" />
      <stop offset=".13" stop-color="var(--paper)" stop-opacity=".6" />
      <stop offset=".31" stop-color="var(--paper)" stop-opacity=".18" />
      <stop offset=".8" stop-color="var(--steel)" stop-opacity=".28" />
      <stop offset=".94" stop-color="var(--steel)" stop-opacity=".64" />
      <stop offset="1" stop-color="var(--paper)" stop-opacity=".5" />
    </linearGradient>
    <linearGradient :id="id + '-wash'" x2=".95" y2=".45">
      <stop stop-color="var(--paper)" />
      <stop offset="1" stop-color="var(--wash)" />
    </linearGradient>
    <pattern
      :id="id + '-hatch'"
      patternUnits="userSpaceOnUse"
      width="3"
      height="3"
      patternTransform="rotate(32)"
    >
      <path d="M.6 0V3" stroke="var(--ink)" stroke-width=".58" opacity=".58" />
    </pattern>
  </defs>
</template>
<script setup lang="ts">
defineProps<{ id: string }>();
</script>
