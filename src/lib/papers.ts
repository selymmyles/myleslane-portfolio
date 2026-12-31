// Exact port of scripts/papers.js from portfolio-redesign.pen
// Generates crisp SVG path elements for Gift Spot's 8 wrapping-paper patterns and scalloped cut edges.

export type PaperKind =
  | "dots"
  | "zigzags"
  | "stripes"
  | "plus signs"
  | "gingham"
  | "scales"
  | "sprinkles"
  | "flowers";

interface PaperPathSpec {
  d: string;
  fill?: string;
  stroke?: string;
  strokeWidth?: number;
  opacity?: number;
}

const f = (n: number) => Math.round(n * 10) / 10;

const dot = (x: number, y: number, r0: number) => {
  const r = f(r0);
  return `M${f(x - r)} ${f(y)}a${r} ${r} 0 1 0 ${f(2 * r)} 0a${r} ${r} 0 1 0 ${f(-2 * r)} 0Z`;
};

const rect = (x: number, y: number, w: number, h: number) =>
  `M${f(x)} ${f(y)}h${f(w)}v${f(h)}h${f(-w)}Z`;

const SPRINKLES: Array<[number, number, number]> = [
  [0.14, 0.18, 35],
  [0.5, 0.1, 110],
  [0.82, 0.22, -20],
  [0.24, 0.5, 80],
  [0.58, 0.44, 15],
  [0.9, 0.56, 125],
  [0.1, 0.84, -45],
  [0.44, 0.78, 150],
  [0.76, 0.86, 60],
];

export function generatePaperPaths(
  kind: PaperKind,
  color: string,
  width: number,
  height: number,
  tile: number
): PaperPathSpec[] {
  const t = tile || 24;
  const cols = Math.ceil(width / t) + 1;
  const rows = Math.ceil(height / t) + 1;

  const tiles = (draw: (x: number, y: number) => string) => {
    let d = "";
    for (let r = -1; r < rows; r++) {
      for (let c = -1; c < cols; c++) {
        d += draw(c * t, r * t);
      }
    }
    return d;
  };

  switch (kind) {
    case "dots":
      return [
        {
          d: tiles((x, y) => [0.25, 0.75].map((k) => dot(x + t * k, y + t * k, t * 0.17)).join("")),
          fill: color,
        },
      ];
    case "zigzags": {
      let d = "";
      const a = t * 0.13;
      for (let r = -1; r < rows * 2; r++) {
        const y = (r * t) / 2 + t / 4;
        d += `M${f(-t)} ${f(y + a)}`;
        for (let k = 1, x = -t / 2; x <= width + t; x += t / 2, k++) {
          d += `L${f(x)} ${f(y + (k % 2 ? -a : a))}`;
        }
      }
      return [{ d, stroke: color, strokeWidth: f(t * 0.09) }];
    }
    case "stripes": {
      let d = "";
      for (let c = -1; c < cols; c++) {
        d += rect(c * t + t * 0.4, 0, t * 0.2, height);
      }
      return [{ d, fill: color }];
    }
    case "plus signs":
      return [
        {
          d: tiles(
            (x, y) =>
              `M${f(x + t * 0.2)} ${f(y + t * 0.5)}h${f(t * 0.6)}M${f(x + t * 0.5)} ${f(y + t * 0.2)}v${f(t * 0.6)}`
          ),
          stroke: color,
          strokeWidth: f(t * 0.18),
        },
      ];
    case "gingham":
      return [
        { d: tiles((x, y) => rect(x, y, t / 2, t / 2)), fill: color },
        {
          d: tiles((x, y) => rect(x + t / 2, y, t / 2, t / 2) + rect(x, y + t / 2, t / 2, t / 2)),
          fill: color,
          opacity: 0.5,
        },
      ];
    case "scales":
      return [
        {
          d: tiles(
            (x, y) =>
              `M${f(x - t / 2)} ${f(y)}a${f(t / 2)} ${f(t / 2)} 0 0 0 ${f(t)} 0M${f(x)} ${f(y + t / 2)}a${f(t / 2)} ${f(t / 2)} 0 0 0 ${f(t)} 0`
          ),
          stroke: color,
          strokeWidth: f(t * 0.07),
        },
      ];
    case "sprinkles":
      return [
        {
          d: tiles((x, y) =>
            SPRINKLES.map(([px, py, deg]) => {
              const g = (deg * Math.PI) / 180;
              const dx = Math.cos(g) * t * 0.1125;
              const dy = Math.sin(g) * t * 0.1125;
              return `M${f(x + px * t - dx)} ${f(y + py * t - dy)}l${f(2 * dx)} ${f(2 * dy)}`;
            }).join("")
          ),
          stroke: color,
          strokeWidth: f(t * 0.08),
        },
      ];
    case "flowers":
      return [
        {
          d: tiles((x, y) =>
            [
              [0.25, 0.25],
              [0.75, 0.75],
            ]
              .map(([cx, cy]) =>
                [0, 1, 2, 3, 4]
                  .map((i) =>
                    dot(
                      x + cx * t + Math.sin(i * 1.2566) * t * 0.125,
                      y + cy * t - Math.cos(i * 1.2566) * t * 0.125,
                      t * 0.085
                    )
                  )
                  .join("")
              )
              .join("")
          ),
          fill: color,
        },
      ];
  }
}

export function generateSawtoothEdge(width: number, toothW: number, height: number, edge: "top" | "bottom"): string {
  const count = Math.ceil(width / toothW);
  const half = toothW / 2;
  if (edge === "top") {
    let d = "M0 0";
    for (let i = 0; i < count; i++) {
      d += `l${f(half)} ${f(height)} ${f(half)} ${f(-height)}`;
    }
    return d + "Z";
  } else {
    let d = `M0 ${f(height)}`;
    for (let i = 0; i < count; i++) {
      d += `l${f(half)} ${f(-height)} ${f(half)} ${f(height)}`;
    }
    return d + "Z";
  }
}
