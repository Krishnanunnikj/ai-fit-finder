// FILE: FitMap.tsx
// Draws the coloured map and moves the red pin.

import { VERDICTS } from '../content/results'
import { REGIONS, type Position, type VerdictId } from '../logic/scoring'

// ============================================================================
// SECTION 1: MAP SIZE
// The size of the drawing, and how points turn into positions on it.
// ============================================================================
const W = 600
const H = 480
const x = (judgement: number) => (judgement / 100) * W
const y = (readiness: number) => H - (readiness / 100) * H

// ============================================================================
// SECTION 2: PLACE NAMES
// ============================================================================
// Where each place name sits, in map coordinates, and how it wraps.
// Why low in each region: the pin stands above its point, so it rarely covers a name there.
const LABELS: Partial<Record<VerdictId, { at: [number, number]; lines: string[] }>> = {
  automation: { at: [12.5, 50], lines: ['Simple', 'automation'] },
  agent: { at: [47.5, 73.5], lines: ['AI agent', 'with approval'] },
  assistant: { at: [85, 45], lines: ['AI assistant'] },
  fix: { at: [25, 10], lines: ['Fix the', 'process first'] },
  people: { at: [75, 10], lines: ['Keep it', 'with people'] },
}

// ============================================================================
// SECTION 3: CONTOUR LINES
// ============================================================================
// Contour lines, so it reads as terrain. Purely decorative and always the same.
const contour = (cx: number, cy: number, radius: number, seed: number) => {
  const points = Array.from({ length: 73 }, (_, i) => {
    const a = (i / 72) * Math.PI * 2
    const r = radius * (1 + 0.13 * Math.sin(3 * a + seed) + 0.07 * Math.sin(5 * a - seed * 1.7))
    return `${(cx + r * 1.25 * Math.cos(a)).toFixed(1)} ${(cy + r * Math.sin(a)).toFixed(1)}`
  })
  return `M${points.join('L')}Z`
}
const CONTOURS = [
  ...Array.from({ length: 9 }, (_, i) => contour(290, 95, 22 + i * 24, 0.6 + i * 0.16)),
  ...Array.from({ length: 5 }, (_, i) => contour(520, 400, 18 + i * 22, 2.4 + i * 0.2)),
]

// ============================================================================
// SECTION 4: DRAW THE MAP
// Layers from back to front: areas, contour lines, borders, names, pin.
// ============================================================================
interface Props {
  position: Position
  /** Set on the result page: the winning region stays bright, the rest fade. */
  verdict?: VerdictId
}

export function FitMap({ position, verdict }: Props) {
  // Keep the whole pin inside the frame when a score is 0 or 100.
  const px = Math.min(W - 18, Math.max(18, x(position.judgement)))
  const py = Math.min(H - 8, Math.max(44, y(position.readiness)))
  const searching = position.uncertainty > 0.001
  const label = verdict
    ? `Map. The pin is on: ${VERDICTS[verdict].place}.`
    : 'Map of possible results. The pin moves as you answer.'

  return (
    <figure className="map">
      <div className="map-frame">
        <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={label}>
          {/* The coloured areas */}
          {REGIONS.map((region) => (
            <g
              key={region.id}
              className={`region region-${region.id}`}
              data-faded={verdict !== undefined && verdict !== region.id}
            >
              {region.rects.map(([j0, j1, r0, r1]) => (
                <rect key={`${j0}-${r0}`} x={x(j0)} y={y(r1)} width={x(j1) - x(j0)} height={y(r0) - y(r1)} />
              ))}
            </g>
          ))}

          {/* The thin contour lines */}
          <g className="contours">{CONTOURS.map((d) => <path key={d} d={d} />)}</g>

          {/* The white borders between areas */}
          <path
            className="borders"
            d={`M0 ${y(40)}H${W} M${x(50)} ${y(40)}V${H} M${x(25)} 0V${y(40)} M${x(25)} ${y(65)}H${x(70)}V0`}
          />

          {/* The place names */}
          {REGIONS.map(({ id }) => {
            const { at, lines } = LABELS[id]!
            return (
              <text key={id} className="place" data-faded={verdict !== undefined && verdict !== id} x={x(at[0])} y={y(at[1])}>
                {lines.map((line, i) => (
                  <tspan key={line} x={x(at[0])} dy={i ? 25 : 0}>{line}</tspan>
                ))}
              </text>
            )
          })}

          {/* The red pin. The dashed circle shrinks as the app gets more sure */}
          <g className="pin" style={{ transform: `translate(${px}px, ${py}px)` }}>
            <circle
              className="search"
              r="200"
              style={{ transform: `scale(${searching ? 0.16 + position.uncertainty * 0.84 : 0})` }}
            />
            <ellipse className="pin-shadow" rx="9" ry="3.5" />
            <path className="pin-body" d="M0 0C-4-12-15-17-15-28A15 15 0 0 1 15-28C15-17 4-12 0 0Z" />
            <circle className="pin-eye" cy="-28" r="5.5" />
          </g>
        </svg>
      </div>
      {/* The labels under the map */}
      <figcaption>
        <span className="axis-y">Ready to hand over <span aria-hidden="true">↑</span></span>
        <span className="axis-x">Needs judgement <span aria-hidden="true">→</span></span>
      </figcaption>
    </figure>
  )
}
