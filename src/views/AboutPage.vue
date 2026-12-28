<template>
  <div class="about-page">
    <div class="about-content">
      <h1>Over dit project</h1>
      <p>
        Deze beslishulp ondersteunt zorgprofessionals in de huisartsenpraktijk bij de beoordeling
        van urineonderzoek. Beoordeel eerst de klachten, alarmsignalen en risicofactoren. De
        uitkomst vervangt geen triage of individuele medische beoordeling.
      </p>
      <h2>Veilig gebruik</h2>
      <ul>
        <li>Kies je rol voordat je begint. Alleen behandelaars zien de behandelopties.</li>
        <li>
          Controleer het advies aan de hand van de actuele richtlijn en het lokale formularium.
        </li>
        <li>Pas de concepttekst voor het EPD aan de werkelijke bevindingen en afspraken aan.</li>
        <li>
          Controleer bij offline gebruik of je de laatste versie hebt zodra je weer online bent.
        </li>
      </ul>
      <h2>Bronnen en controle</h2>
      <p>
        De beslisregels zijn vergeleken met de NHG-Standaard van juli 2026 en de LESA van oktober
        2026. Van de NHG-TriageWijzer is alleen de openbare inleiding gecontroleerd.
      </p>
      <table class="guidelines-table">
        <thead>
          <tr>
            <th scope="col">Bron</th>
            <th scope="col">Geraadpleegd</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="g in guidelines" :key="g.name">
            <td>
              <TextLink v-if="g.url" :href="g.url">{{ g.name }}</TextLink
              ><span v-else>{{ g.name }}</span>
            </td>
            <td>
              <time :datetime="g.reviewedIso">{{ g.reviewed }}</time>
            </td>
          </tr>
        </tbody>
      </table>

      <h2>Contact</h2>
      <p>
        Ontwikkeld door
        <TextLink href="https://www.linkedin.com/in/martienoranje">Martien Oranje</TextLink>. Bekijk
        de broncode of meld een fout op
        <TextLink href="https://github.com/moranje/urinest.rip">GitHub</TextLink>. Vermeld geen
        patiëntgegevens.
      </p>

      <p class="build-info">v{{ version }} · bijgewerkt {{ buildDate }}</p>
    </div>
  </div>
</template>

<script setup lang="ts">
import TextLink from "../components/primitives/TextLink.vue";
import { guidelineReviews } from "../lib/guidelines";

const version = __APP_VERSION__;
const buildDate = __BUILD_DATE__;

const guidelines = guidelineReviews;
</script>

<style scoped>
.about-page {
  padding: var(--spacing-lg) var(--spacing-md);
}
.about-content {
  max-width: min(45rem, var(--layout-content-max-width));
  padding: clamp(1rem, 4vw, 2rem);
  background: var(--panel-surface);
  box-shadow: var(--panel-shadow);
  border-radius: 1.25rem;
  line-height: 1.6;
  overflow-wrap: anywhere;
  margin: 0 auto;
}
.about-content ul {
  padding-left: var(--spacing-lg);
}
.about-content li {
  margin-bottom: var(--spacing-sm);
}

.guidelines-table {
  width: 100%;
  border-collapse: collapse;
  margin: var(--spacing-md) 0;
  font: var(--md-sys-typescale-body-medium);
}
.guidelines-table th:last-child {
  width: 32%;
}
.guidelines-table th {
  text-align: left;
  padding: 0.65rem var(--spacing-sm);
  border-bottom: 2px solid var(--md-sys-color-outline-variant);
  color: var(--md-sys-color-on-surface-variant);
  font: var(--md-sys-typescale-label-medium);
}
.guidelines-table td {
  padding: 0.65rem var(--spacing-sm);
  border-bottom: 1px solid var(--md-sys-color-outline-variant);
}

.build-info {
  margin-top: var(--spacing-xl);
  font: var(--md-sys-typescale-body-small);
  color: var(--md-sys-color-on-surface-variant);
}
.about-content h1 {
  margin-top: 0;
  font-weight: 670;
  letter-spacing: -0.03em;
}
.about-content h2 {
  margin-top: var(--spacing-xl);
  font-size: 1.25rem;
  font-weight: 640;
  letter-spacing: -0.02em;
}
.about-content li::marker {
  color: var(--md-sys-color-primary);
}
.guidelines-table tbody tr:hover {
  background: var(--canvas);
}
.guidelines-table tr {
  transition: background-color var(--motion-duration-short) var(--motion-easing-standard);
}
.guidelines-table tbody tr:is(:hover, :focus-within) {
  background: var(--canvas);
}
.guidelines-table time {
  color: var(--md-sys-color-on-surface-variant);
  font: var(--md-sys-typescale-body-small);
  font-variant-numeric: tabular-nums;
}
@media (max-width: 37.5rem) {
  .about-page {
    padding: var(--spacing-md) var(--spacing-sm);
  }
  .guidelines-table td,
  .guidelines-table th {
    padding-inline: var(--spacing-xs);
  }
  .guidelines-table th:last-child {
    width: 38%;
  }
}
</style>
