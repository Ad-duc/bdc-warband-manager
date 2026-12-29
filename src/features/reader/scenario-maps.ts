/*
 * File:        src/features/reader/scenario-maps.ts
 * Role:        Battlefield maps of the nine scenarios, redrawn as SVG from the
 *              measurements given by the rules (36" by 36" battlefield, entry
 *              points, deployment zones, objective areas). They replace the
 *              "[Schéma : carte du champ de bataille...]" descriptions of the
 *              scenarios chapter in the rules reader and in the print view.
 *              Labels use the French terms of the glossary. Drawn with the
 *              current text colour, so the maps follow the theme of the page.
 * Author:      Adrien Duclaud
 * Created:     2026-12-29
 * License:     MIT (code). The scenarios belong to their author, see README.
 */

/** Side of the battlefield, in inches. */
const SIDE = 36;
const CENTRE = SIDE / 2;
/** cos(45 degrees): where a radius drawn on the diagonal meets its circle. */
const DIAGONAL = Math.SQRT1_2;

type Corner = "tl" | "tr" | "bl" | "br";

const CORNERS: Record<Corner, { x: number; y: number; sx: number; sy: number }> = {
  tl: { x: 0, y: 0, sx: -1, sy: -1 },
  tr: { x: SIDE, y: 0, sx: 1, sy: -1 },
  bl: { x: 0, y: SIDE, sx: -1, sy: 1 },
  br: { x: SIDE, y: SIDE, sx: 1, sy: 1 },
};

const ENTRY_POINT = "Point d'entrée";

/** Rounded coordinate, to keep the markup short and stable. */
function n(value: number): string {
  return String(Math.round(value * 100) / 100);
}

function inches(value: number): string {
  return `${value}"`;
}

function text(x: number, y: number, lines: readonly string[], cls = "map-label", anchor = "middle"): string {
  const spans = lines
    .map((line, i) => `<tspan x="${n(x)}" dy="${i === 0 ? 0 : 1.7}">${line}</tspan>`)
    .join("");
  return `<text class="${cls}" x="${n(x)}" y="${n(y)}" text-anchor="${anchor}">${spans}</text>`;
}

function dimension(x: number, y: number, value: number): string {
  return text(x, y, [inches(value)], "map-dimension");
}

function line(x1: number, y1: number, x2: number, y2: number, cls = "map-measure"): string {
  return `<line class="${cls}" x1="${n(x1)}" y1="${n(y1)}" x2="${n(x2)}" y2="${n(y2)}"/>`;
}

/** Battlefield edge with a light grid, one square every 3". */
function battlefield(): string {
  const grid: string[] = [];
  for (let at = 3; at < SIDE; at += 3) {
    grid.push(line(at, 0, at, SIDE, "map-grid"), line(0, at, SIDE, at, "map-grid"));
  }
  return `${grid.join("")}<rect class="map-edge" x="0" y="0" width="${SIDE}" height="${SIDE}"/>`;
}

/** Entry point: a label outside the corner and an arrow head pointing at it. */
function entryPoint(corner: Corner): string {
  const { x, y, sx, sy } = CORNERS[corner];
  const head = [
    [x + 0.3 * sx, y + 0.3 * sy],
    [x + 2 * sx, y + 0.8 * sy],
    [x + 0.8 * sx, y + 2 * sy],
  ]
    .map(([px, py]) => `${n(px ?? 0)},${n(py ?? 0)}`)
    .join(" ");
  const label = text(x, sy < 0 ? -1.2 : SIDE + 2.4, [ENTRY_POINT], "map-label", sx < 0 ? "start" : "end");
  return `<polygon class="map-arrow" points="${head}"/>${label}`;
}

/** Deployment zone: quarter of a circle around an entry point, with its radius. */
function zone(corner: Corner, radius: number): string {
  const { x, y, sx, sy } = CORNERS[corner];
  // The zone lies inside the battlefield: towards the opposite of the corner signs.
  const ax = x - sx * radius;
  const ay = y - sy * radius;
  const sweep = sx === sy ? 1 : 0;
  const path = `M${n(x)} ${n(y)} L${n(ax)} ${n(y)} A${radius} ${radius} 0 0 ${sweep} ${n(x)} ${n(ay)} Z`;
  const ex = x - sx * radius * DIAGONAL;
  const ey = y - sy * radius * DIAGONAL;
  // The measure sits beside the radius, on the side away from the corner edge.
  const labelX = (x + ex) / 2 - sx * 1.5;
  const labelY = (y + ey) / 2 + (sy < 0 ? -0.6 : 1.6);
  return `<path class="map-zone" d="${path}"/>${line(x, y, ex, ey)}${dimension(labelX, labelY, radius)}`;
}

/** Circle around the centre of the battlefield, with its radius and its name. */
function centreCircle(radius: number, label: readonly string[]): string {
  const ex = CENTRE + radius * DIAGONAL;
  const ey = CENTRE - radius * DIAGONAL;
  return (
    `<circle class="map-area" cx="${CENTRE}" cy="${CENTRE}" r="${radius}"/>` +
    line(CENTRE, CENTRE, ex, ey) +
    dimension((CENTRE + ex) / 2 + 1.6, (CENTRE + ey) / 2 + 1.2, radius) +
    text(CENTRE, CENTRE + 2.4, label)
  );
}

function area(x: number, y: number, width: number, height: number, cls = "map-area"): string {
  return `<rect class="${cls}" x="${n(x)}" y="${n(y)}" width="${n(width)}" height="${n(height)}"/>`;
}

/** Width above a rectangle and height on its right, each with its measure line. */
function sizes(x: number, y: number, width: number, height: number): string {
  return (
    line(x, y - 0.8, x + width, y - 0.8) +
    dimension(x + width / 2, y - 1.3, width) +
    line(x + width + 0.8, y, x + width + 0.8, y + height) +
    text(x + width + 1.4, y + height / 2 + 0.5, [inches(height)], "map-dimension", "start")
  );
}

function diamond(x: number, y: number, size: number): string {
  const points = [
    [x, y - size],
    [x + size, y],
    [x, y + size],
    [x - size, y],
  ]
    .map(([px, py]) => `${n(px ?? 0)},${n(py ?? 0)}`)
    .join(" ");
  return `<polygon class="map-marker" points="${points}"/>`;
}

const ALL_CORNERS: readonly Corner[] = ["tl", "tr", "bl", "br"];

/** Entry points at the given corners and the two zones drawn by the book. */
function deployment(radius: number, corners: readonly Corner[] = ALL_CORNERS): string {
  return zone("tl", radius) + zone("br", radius) + corners.map(entryPoint).join("");
}

function deadlyEncounter(): string {
  return deployment(12) + centreCircle(6, ["Tenir", "le centre"]);
}

function glimmersInTheDark(): string {
  return deployment(12) + centreCircle(8, ["Trésor"]);
}

function noQuarter(): string {
  const street = 4;
  const from = CENTRE - street / 2;
  return (
    area(from, 0, street, SIDE, "map-street") +
    area(0, from, SIDE, street, "map-street") +
    deployment(9) +
    centreCircle(6, ["Zone sans", "contrôle"])
  );
}

function theChapel(): string {
  const [width, height] = [12, 16];
  const [x, y] = [CENTRE - width / 2, CENTRE - height / 2];
  return (
    deployment(9) +
    area(x, y, width, height) +
    sizes(x, y, width, height) +
    text(CENTRE, CENTRE - 0.3, ["La", "Chapelle"])
  );
}

function theFind(): string {
  const side = 8;
  const from = CENTRE - side / 2;
  return (
    deployment(6) +
    area(from, from, side, side) +
    sizes(from, from, side, side) +
    text(CENTRE, from + side + 2, ["La Possession", "en ruine"])
  );
}

function streetOfDeath(): string {
  // The rules give a street 5" to 6" wide; the hit starts more than 18" from the escape edge.
  const width = 5.5;
  const x = CENTRE - width / 2;
  const far = 18;
  return (
    area(x, 0, width, far, "map-street") +
    area(x, far, width, SIDE - far, "map-area") +
    line(x + width + 1, 0, x + width + 1, far) +
    text(x + width + 1.6, far / 2 + 0.5, [inches(far)], "map-dimension", "start") +
    `<text class="map-label" transform="translate(${n(x - 1.2)} ${CENTRE}) rotate(-90)" text-anchor="middle">La Rue</text>` +
    text(CENTRE, -1.2, ["6 - Bord d'évasion"]) +
    text(CENTRE, SIDE + 2.4, ["1"]) +
    text(-1.2, CENTRE + 0.5, ["2-3"], "map-label", "end") +
    text(SIDE + 1.2, CENTRE + 0.5, ["4-5"], "map-label", "start")
  );
}

function ruinedHalls(): string {
  const [yard, hall] = [12, 8];
  const from = CENTRE - yard / 2;
  const mid = CENTRE - hall / 2;
  const halls: readonly (readonly [number, number])[] = [
    [mid, from - hall],
    [mid, from + yard],
    [from - hall, mid],
    [from + yard, mid],
  ];
  return (
    deployment(6) +
    area(from, from, yard, yard, "map-street") +
    text(CENTRE, CENTRE - 0.4, ["Cour", `${inches(yard)} x ${inches(yard)}`]) +
    halls
      .map(([x, y]) => area(x, y, hall, hall) + text(x + hall / 2, y + hall / 2 + 0.5, ["Salle"]))
      .join("") +
    sizes(mid, from - hall, hall, hall)
  );
}

function burnTheWitch(): string {
  const side = 12;
  const from = CENTRE - side / 2;
  return (
    deployment(6) +
    area(from, from, side, side) +
    sizes(from, from, side, side) +
    text(CENTRE, from - 3.2, ["Place publique"]) +
    diamond(CENTRE, CENTRE - 1, 1.5) +
    text(CENTRE, CENTRE + 3, ["Le Bûcher"])
  );
}

function rumoursOfRelics(): string {
  // Each vault is 8" across and 8" up or down from the centre of the battlefield.
  const step = 8;
  const [left, right] = [CENTRE - step, CENTRE + step];
  const [top, bottom] = [CENTRE - step, CENTRE + step];
  const vault = "Chambre forte";
  return (
    deployment(12, ["tl", "br"]) +
    line(left, bottom, left, CENTRE) +
    line(left, CENTRE, right, CENTRE) +
    line(right, CENTRE, right, top) +
    line(CENTRE, CENTRE - 0.6, CENTRE, CENTRE + 0.6) +
    text(left - 0.7, CENTRE + step / 2 + 0.5, [inches(step)], "map-dimension", "end") +
    dimension(CENTRE - step / 2, CENTRE - 0.7, step) +
    dimension(CENTRE + step / 2, CENTRE + 1.9, step) +
    text(right + 0.7, CENTRE - step / 2 + 0.5, [inches(step)], "map-dimension", "start") +
    diamond(right, top, 1.2) +
    text(right, top - 2, [vault]) +
    diamond(left, bottom, 1.2) +
    text(left, bottom + 3.2, [vault])
  );
}

const MAPS: readonly (() => string)[] = [
  deadlyEncounter,
  glimmersInTheDark,
  noQuarter,
  theChapel,
  theFind,
  streetOfDeath,
  ruinedHalls,
  burnTheWitch,
  rumoursOfRelics,
];

export const SCENARIO_MAP_COUNT = MAPS.length;

function escapeAttribute(value: string): string {
  return value.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

/**
 * Map of a scenario (1 to 9) as an SVG image named by its description, or
 * undefined when the scenario has no map.
 */
export function scenarioMapSvg(scenario: number, description: string): string | undefined {
  const draw = MAPS[scenario - 1];
  if (draw === undefined) return undefined;
  return (
    `<svg class="scenario-map" viewBox="-7 -4 50 44" role="img" aria-label="${escapeAttribute(description)}">` +
    battlefield() +
    draw() +
    "</svg>"
  );
}
