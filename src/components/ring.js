const R = 122;
const CENTER = 134;
const CIRC = 2 * Math.PI * R;

export function ringArcAttrs(pct, hit) {
  return {
    offset: CIRC * (1 - Math.min(1, pct)),
    stroke: hit ? "#2A5F82" : "#DDA02F",
  };
}

export function ringMarkup(pct, hit) {
  const { offset, stroke } = ringArcAttrs(pct, hit);

  const ticks = Array.from({ length: 12 }, (_, i) => {
    const a = (i / 12) * Math.PI * 2;
    const r1 = R - 17;
    const r2 = R - 11;
    const x1 = CENTER + Math.cos(a) * r1;
    const y1 = CENTER + Math.sin(a) * r1;
    const x2 = CENTER + Math.cos(a) * r2;
    const y2 = CENTER + Math.sin(a) * r2;
    const w = i % 3 === 0 ? 2 : 1;
    return `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="#D5C8B1" stroke-width="${w}" stroke-linecap="round" />`;
  }).join("");

  return `
    <svg width="268" height="268" viewBox="0 0 268 268" style="position:absolute;inset:0;transform:rotate(-90deg);">
      ${ticks}
      <circle cx="${CENTER}" cy="${CENTER}" r="${R}" fill="none" stroke="#E2D6C1" stroke-width="9" />
      <circle id="ring-arc" cx="${CENTER}" cy="${CENTER}" r="${R}" fill="none" stroke="${stroke}" stroke-width="9"
        stroke-linecap="round" stroke-dasharray="${CIRC}" stroke-dashoffset="${offset}"
        style="transition: stroke-dashoffset 700ms cubic-bezier(.4,0,.2,1), stroke 400ms ease;" />
    </svg>
  `;
}
