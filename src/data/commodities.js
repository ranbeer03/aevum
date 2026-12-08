// Commodity catalogue. Adding a commodity means adding an object here and
// dropping its image in /public/media/. Each gets a card on /commodities, its
// own page at /commodities/<slug>, and its sheet as /downloads/<slug>.pdf.
//
// `specs` is the quality parameters table, one row per parameter: `group`,
// `param`, `unit`, and `spec` (guaranteed, 'max 0.50' / 'min 65.0' /
// '20.00–22.00') and `typical` once confirmed. A row without them shows a
// dash. Never invent numbers here: every figure comes from a producer's
// certificate.

export const commodities = [
  {
    slug: 'clinker',
    name: 'Cement Clinker',
    image: '/media/clinker-macro.webp',
    imageAlt: 'Grey cement clinker nodules in close detail, lit by warm side light',
    panelImage: '/media/clinker-panel.webp',
    panelImageAlt: 'Stockpile of cement clinker under dramatic dusk light',
    intro:
      'Clinker is the intermediate product of cement making: limestone and clay fired in a rotary kiln at around 1,450 °C into dense grey nodules. It travels dry and stores without setting, so clinker, not finished cement, is what moves in bulk between plants.',
    body:
      'We supply Ordinary Portland clinker from established UAE producers, with low-alkali and sulphate-resistant grades against buyer specification. Every cargo is sold on a defined chemistry and independently inspected at handover.',
    // From the producer's OPC clinker certificate of 12 October 2026: the
    // range column is the guarantee, the typical column that batch's analysis.
    specStandard:
      'Suitable for Ordinary Portland Cement to BS EN 197-1:2011 CEM I 42.5N and ASTM C150:2012 Type I.',
    specsNote:
      'Chemistry to ASTM C114, phases by Bogue calculation. Typical values are from a recent certificate of analysis, and a certificate travels with every cargo.',
    specs: [
      { group: 'Chemical parameters', param: 'Loss on ignition (LOI)', spec: 'max 0.50', typical: '0.22', unit: '%' },
      { group: 'Chemical parameters', param: 'Insoluble residue (IR)', spec: 'max 0.50', typical: '0.14', unit: '%' },
      { group: 'Chemical parameters', param: 'Silicon dioxide (SiO₂)', spec: '20.00–22.00', typical: '21.56', unit: '%' },
      { group: 'Chemical parameters', param: 'Aluminium oxide (Al₂O₃)', spec: '4.80–5.80', typical: '5.35', unit: '%' },
      { group: 'Chemical parameters', param: 'Ferric oxide (Fe₂O₃)', spec: '3.50–4.50', typical: '3.86', unit: '%' },
      { group: 'Chemical parameters', param: 'Calcium oxide (CaO)', spec: 'min 65.0', typical: '65.92', unit: '%' },
      { group: 'Chemical parameters', param: 'Magnesium oxide (MgO)', spec: 'max 2.50', typical: '1.52', unit: '%' },
      { group: 'Chemical parameters', param: 'Sulphur trioxide (SO₃)', spec: 'max 1.0', typical: '0.50', unit: '%' },
      { group: 'Chemical parameters', param: 'Chloride (Cl)', spec: 'max 0.10', typical: '0.01', unit: '%' },
      { group: 'Chemical parameters', param: 'Total alkalis (Na₂O eq.)', spec: 'max 0.75', typical: '0.59', unit: '%' },
      { group: 'Chemical parameters', param: 'Free lime', spec: 'max 2.00', typical: '1.02', unit: '%' },
      { group: 'Chemical modules', param: 'Lime saturation factor (LSF)', spec: 'min 93.5', typical: '95.27', unit: '%' },
      // ratios: the certificate prints % against these, which they are not
      { group: 'Chemical modules', param: 'Silica modulus (SM)', spec: 'max 2.55', typical: '2.34' },
      { group: 'Chemical modules', param: 'Alumina modulus (AM)', spec: 'max 1.60', typical: '1.39' },
      { group: 'Chemical modules', param: 'Tricalcium silicate (C₃S)', spec: 'min 55.0', typical: '63.04', unit: '%' },
      { group: 'Chemical modules', param: 'Dicalcium silicate (C₂S)', spec: '12.0–20.0', typical: '14.25', unit: '%' },
      { group: 'Chemical modules', param: 'Tricalcium aluminate (C₃A)', spec: 'min 7.0', typical: '7.65', unit: '%' },
      { group: 'Chemical modules', param: 'Tetra\u00ADcalcium alumino\u00ADferrite (C₄AF)', spec: '10.00–14.00', typical: '11.75', unit: '%' },
      { group: 'Size distribution', param: 'Over 25 mm', typical: '13.60', unit: '%' },
      { group: 'Size distribution', param: 'Passing 5 mm screen', typical: '23.70', unit: '%' },
      { group: 'Size distribution', param: 'Litre weight (12.5 to 5 mm)', typical: '1300', unit: 'g/l' },
    ],
    applications: [
      'Cement grinding plants',
      'Integrated plants covering kiln outages',
      'Low-alkali concrete applications',
      'Sulphate-resistant cement production',
    ],
    logistics:
      'Delivered by covered tipper from plant gate to grinding mill or port stockyard, as spot cargoes or term offtake.',
  },
  {
    slug: 'limestone',
    name: 'Limestone',
    image: '/media/limestone-macro.webp',
    imageAlt: 'Layered ivory limestone strata in close detail',
    panelImage: '/media/limestone-panel.webp',
    panelImageAlt: 'Terraced limestone quarry face in the Hajar mountains at first light',
    intro:
      'The Hajar mountains of Fujairah and Ras Al Khaimah hold some of the region’s richest limestone reserves. Aevum trades the stone at its source.',
    body:
      'Cement-grade and high-calcium limestone from established Hajar-range quarries, crushed and screened to the fraction you specify, from fine cuts to graded lump. Chemistry is defined per contract and verified by independent analysis where required.',
    specsNote:
      'Granulometry is cut to customer-specified fractions. Certificates of analysis are available on request.',
    // TODO(client): the guaranteed and typical figures for each row, and the
    // standard the stone suits (`specStandard`, as on clinker)
    specs: [
      { group: 'Chemical parameters', param: 'Calcium carbonate (CaCO₃)', unit: '%' },
      { group: 'Chemical parameters', param: 'Silicon dioxide (SiO₂)', unit: '%' },
      { group: 'Chemical parameters', param: 'Magnesium oxide (MgO)', unit: '%' },
      { group: 'Physical parameters', param: 'Moisture', unit: '%' },
      { group: 'Physical parameters', param: 'Granulometry', unit: 'mm' },
    ],
    applications: [
      'Cement raw meal',
      'Construction aggregates and roadbase',
      'Chemical and industrial applications',
      'Water treatment',
    ],
    logistics:
      'Ex-quarry collection or delivery by road across the Emirates, with screening, stockpiling and port delivery coordinated under one contract.',
  },
];
