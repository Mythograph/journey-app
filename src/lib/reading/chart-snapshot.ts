// A small, storable record of a chart: the activations plus the derived
// headline facts. Saved with each Life Questions reading so the reading page
// can draw bodygraphs and rebuild the reader's profile without geocoding the
// birth city again on every visit.

import type { Chart, PlanetActivation, CenterName } from "../chart-engine/types.js";
import {
  mechanicalGates,
  deriveDefinedChannels,
  deriveDefinedCenters,
  gateLineMidLongitude,
} from "../chart-engine/derivation.js";
import { humanDesignProfileFromChart, geneKeysProfileFromChart, activationsFromChart } from "../narrative.js";
import { signIndex, type Activation, type HumanDesignProfile, type GeneKeysProfile, type SignPlanet } from "../cosmic-core/index.js";

export interface ChartSnapshot {
  type: Chart["type"];
  strategy: string;
  authority: Chart["authority"];
  profile: string;
  incarnationCross: string;
  personality: PlanetActivation[];
  design: PlanetActivation[];
  /** Conscious longitudes of the planets that carry sign questions (from 4 Dec 2026). */
  longitudes?: Record<string, number>;
}

/** The planets whose sign shapes a writing question. */
const SIGN_PLANETS = ["Venus", "Mars", "Jupiter", "Saturn"];

export function snapshotFromChart(chart: Chart): ChartSnapshot {
  return {
    type: chart.type,
    strategy: chart.strategy,
    authority: chart.authority,
    profile: chart.profile,
    incarnationCross: chart.incarnationCross,
    personality: chart.personalityActivations.map(({ planet, gate, line }) => ({ planet, gate, line })),
    design: chart.designActivations.map(({ planet, gate, line }) => ({ planet, gate, line })),
    ...(chart.personalityLongitudes
      ? { longitudes: Object.fromEntries(SIGN_PLANETS.filter((p) => chart.personalityLongitudes![p] != null).map((p) => [p, chart.personalityLongitudes![p]])) }
      : {}),
  };
}

/** Rebuild the parts of a Chart the narrative adapters and renderer need. */
export function chartFromSnapshot(s: ChartSnapshot): Chart {
  const personalityGates = mechanicalGates(s.personality);
  const designGates = mechanicalGates(s.design);
  const definedGates = new Set([...personalityGates, ...designGates]);
  const definedChannels = deriveDefinedChannels(definedGates);
  const definedCenters = deriveDefinedCenters(definedChannels);
  return {
    birthData: { date: "", time: "", city: "" },
    type: s.type,
    strategy: s.strategy,
    authority: s.authority,
    profile: s.profile,
    incarnationCross: s.incarnationCross,
    personalityActivations: s.personality,
    designActivations: s.design,
    ...(s.longitudes ? { personalityLongitudes: s.longitudes } : {}),
    definedGates,
    definedChannels,
    definedCenters,
    bodygraphSvg: "",
    debug: {} as Chart["debug"],
  } as Chart;
}

export interface ReadingInputs {
  profile: HumanDesignProfile;
  geneKeys: GeneKeysProfile;
  activations: Activation[];
  /** Sign (0 = Aries) of conscious Venus, Mars, Saturn and Jupiter, for their writing questions. */
  signs: Partial<Record<SignPlanet, number>>;
  bodygraph: {
    definedCenters: Set<CenterName>;
    definedChannels: [number, number][];
    personalityGates: Set<number>;
    designGates: Set<number>;
  };
}

/** Everything the Life Questions builder and reading page need, from one chart. */
/**
 * The sign of each conscious planet with a sign question. Uses the exact
 * longitude when the chart has it; older readings fall back to the middle of
 * the planet's gate and line, which is right except within half a line of a
 * sign's edge.
 */
export function signsFromChart(chart: Chart): Partial<Record<SignPlanet, number>> {
  const out: Partial<Record<SignPlanet, number>> = {};
  for (const [key, name] of [["venus", "Venus"], ["mars", "Mars"], ["saturn", "Saturn"], ["jupiter", "Jupiter"]] as const) {
    const lon = chart.personalityLongitudes?.[name];
    if (lon != null) { out[key] = signIndex(lon); continue; }
    const a = chart.personalityActivations.find((x) => x.planet === name);
    if (a) out[key] = signIndex(gateLineMidLongitude(a.gate, a.line));
  }
  return out;
}

export function readingInputsFromChart(chart: Chart): ReadingInputs {
  const activations: Activation[] = activationsFromChart(chart);
  return {
    profile: humanDesignProfileFromChart(chart),
    geneKeys: geneKeysProfileFromChart(chart),
    activations,
    signs: signsFromChart(chart),
    bodygraph: {
      definedCenters: chart.definedCenters,
      definedChannels: chart.definedChannels,
      personalityGates: mechanicalGates(chart.personalityActivations),
      designGates: mechanicalGates(chart.designActivations),
    },
  };
}
