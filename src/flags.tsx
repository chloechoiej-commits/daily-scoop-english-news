// Small SVG flags for the read-aloud buttons (flag emoji show as letters on Windows).

const star = (cx: number, cy: number, outer: number, points = 7) => {
  const inner = outer * (points === 5 ? 0.45 : 0.5)
  return Array.from({ length: points * 2 }, (_, i) => {
    const r = i % 2 ? inner : outer
    const angle = (Math.PI / points) * i - Math.PI / 2
    return `${(cx + r * Math.cos(angle)).toFixed(2)},${(cy + r * Math.sin(angle)).toFixed(2)}`
  }).join(' ')
}

// Union Jack drawn in a 60x30 box.
const UnionJack = () => <g>
  <rect width="60" height="30" fill="#012169"/>
  <path d="M0,0 L60,30 M60,0 L0,30" stroke="#fff" strokeWidth="6"/>
  <path d="M0,0 L60,30 M60,0 L0,30" stroke="#C8102E" strokeWidth="2"/>
  <path d="M30,0 V30 M0,15 H60" stroke="#fff" strokeWidth="10"/>
  <path d="M30,0 V30 M0,15 H60" stroke="#C8102E" strokeWidth="6"/>
</g>

export function FlagUS() {
  return <svg viewBox="0 0 76 40" aria-hidden="true">
    <rect width="76" height="40" fill="#fff"/>
    {Array.from({ length: 7 }, (_, i) => <rect key={i} y={(i * 2 * 40) / 13} width="76" height={40 / 13} fill="#B22234"/>)}
    <rect width="30.4" height={(40 * 7) / 13} fill="#3C3B6E"/>
    {Array.from({ length: 4 }, (_, r) => Array.from({ length: 5 }, (_, c) => <circle key={`${r}-${c}`} cx={3.4 + c * 5.9 + (r % 2) * 2.9} cy={3.2 + r * 4.9} r="1.1" fill="#fff"/>))}
  </svg>
}

export function FlagGB() {
  return <svg viewBox="0 0 60 30" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><UnionJack/></svg>
}

export function FlagAU() {
  return <svg viewBox="0 0 60 30" aria-hidden="true">
    <rect width="60" height="30" fill="#012169"/>
    <svg width="30" height="15" viewBox="0 0 60 30"><UnionJack/></svg>
    <polygon points={star(15, 22.5, 4.2)} fill="#fff"/>
    <polygon points={star(45, 24.5, 2.2)} fill="#fff"/>
    <polygon points={star(37.5, 14, 2.2)} fill="#fff"/>
    <polygon points={star(45, 5.5, 2.2)} fill="#fff"/>
    <polygon points={star(51.5, 12, 2.2)} fill="#fff"/>
    <polygon points={star(48, 16.5, 1.2, 5)} fill="#fff"/>
  </svg>
}
