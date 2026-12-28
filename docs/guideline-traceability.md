# Richtlijntraceerbaarheid

Deze repo behandelt flow-inhoud als klinische productcode. Iedere zichtbare vraag, antwoordset,
resultaatkaart en redirect in `public/main.json` moet daarom onderbouwd zijn in
`docs/guideline-traceability.json`.

Voor nieuwe richtlijnwebsites, domeinpakketten en AI-gegenereerde flows geldt aanvullend
`docs/ai-guideline-authoring.md`. Die guide beschrijft hoe bronregister, vraagverdediging,
antwoordopties, info-knoppen, rolverantwoordelijkheden, gebruikerstaal, telemetry/privacy en tests
moeten worden opgebouwd voordat content wordt gepubliceerd.

## Gate

Run:

```bash
npm run build
npm run check:guidelines
```

De gate faalt wanneer:

- een flow, vraag, antwoordset, resultaatkaart of redirect niet in de matrix staat;
- een flow in `optionDefenseRequiredForFlows` staat en een antwoordoptie geen `optionClaims`
  evidence-node met bronverwijzing heeft;
- een flow in `questionDefenseRequiredForFlows` staat en een vraag geen `clinicalPurpose`,
  `placementReason`, `omissionRisk`, `privacyClass` of `testCases` heeft;
- een matrix-entry naar een onbekende bron verwijst;
- een bronlink geen HTTPS gebruikt of naar een host buiten `allowedSourceHosts` verwijst;
- een richtlijnreview ouder is dan `maxReviewAgeDays` in de matrix.

`allowedSourceHosts` is bewust een exact-host allowlist. Nieuwe richtlijnbronnen moeten eerst met
publisher, versie, beperkingen en reviewdatum aan het bronregister worden toegevoegd voordat hun
links in flow-resultaten zichtbaar mogen worden.

`strip` is de eerste volledig uitgewerkte testcase voor vraag- en antwoordoptieverdediging. De
matrix controleert daar per vraag klinisch doel, plaatsing, omission-risk, privacyklasse en
testcases, en per optie claim, verdict en bron-ID. Nieuwe domeinen kunnen dezelfde gates aanzetten
door hun flow-ID aan `questionDefenseRequiredForFlows` en `optionDefenseRequiredForFlows` toe te
voegen.

## Inhoudelijke hercontrole op 28 december 2026

**Klinische vrijgave staat open.** De aangeleverde NHG-Standaard M05 versie 5.5 (juli 2026)
en LESA versie 2026.2.1 (oktober 2026) zijn gecontroleerd voor de onderdelen van de beslisroutes.
De PDF-bestanden blijven buiten de repository. De limiet van 183 dagen blijft gelden.
De datum bovenaan het bronregister beschrijft de laatste wijziging van de matrix.
De datum per bron geeft aan wanneer die bron voor de beschreven toepassing is gecontroleerd.

Het openbare NHG-herzieningsbericht onderbouwt de ketaminewaarschuwing en terughoudendheid met
pivmecillinam. De openbare inleiding bij de NHG-TriageWijzer beschrijft het toepassingsgebied en
de extra ingangsklacht bij mogelijke zwangerschap. De criteria achter de login zijn niet beoordeeld.
De sleutels `triage.u2` en `triage.u3` blijven bestaan voor oudere links. De uitkomsten wijzen
geen vaste urgentiecategorie toe. De triagist gebruikt het actuele protocol.

Zie [de inhoudelijke beoordeling en testresultaten](design-audit-2026-12-28.md) voor de wijzigingen
per route, de gebruikte bronnen en de controles die voor publicatie nodig zijn.

## Historische review van 1 juni 2026

Primaire bronnen zijn opnieuw gecontroleerd op 1 juni 2026:

- NHG-Standaard Urineweginfecties: diagnostiek, beleid, risicogroepen, katheterbeleid,
  zwangerschap, profylaxe, pivmecillinam en ketamine-alert.
- NHG LESA Laboratoriumdiagnostiek: nitriet/leukocytenvolgorde, dipslide, sediment en kweek.
- Verenso Urineweginfecties bij kwetsbare ouderen: symptoomcriteria, niet behandelen van
  asymptomatische bacteriurie en katheterbeleid.
- NVU Hematurie 2023 en NVKC/FMS hematurie-laboratoriumdiagnostiek: zichtbare hematurie,
  microscopische hematurie, proteinurie en sedimentbevestiging.
- NHG-TriageWijzer: publieke urgentiecategorieen voor U2/U3-labels; inhoudelijke
  UWI-beslissingen blijven gekoppeld aan NHG/Verenso.

## Geneesmiddelen en differentiaaldiagnose

Pivmecillinam is bewust niet als standaard behandeloptie
toegevoegd: de NHG-bron adviseert terughoudendheid en beschrijft lage tot zeer lage
bewijszekerheid ten opzichte van bestaande opties.

De actuele NHG ketamine-alert is verwerkt als waarschuwing bij negatieve of niet-toepasbare
UWI-uitkomsten. Dat is bewust geen extra universele vraag, omdat de richtlijn dit formuleert als
alert bij onverklaarde, therapieresistente of recidiverende urologische klachten, vooral bij
jongvolwassenen.
