const svgBase = {
  width: 20, height: 20, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor',
  strokeWidth: 1.8, strokeLinecap: 'round', strokeLinejoin: 'round', 'aria-hidden': true,
}

export const Lupa = (p) => <svg {...svgBase} {...p}><circle cx="11" cy="11" r="7" /><path d="m20 20-3.5-3.5" /></svg>
export const Pino = (p) => <svg {...svgBase} {...p}><path d="M12 21s7-6.2 7-11a7 7 0 1 0-14 0c0 4.8 7 11 7 11Z" /><circle cx="12" cy="10" r="2.5" /></svg>
export const Relogio = (p) => <svg {...svgBase} {...p}><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></svg>
export const Fechar = (p) => <svg {...svgBase} width={14} height={14} strokeWidth={2.4} {...p}><path d="M6 6l12 12M18 6 6 18" /></svg>
export const Coracao = ({ cheio, ...p }) => (
  <svg {...svgBase} fill={cheio ? 'currentColor' : 'none'} {...p}>
    <path d="M12 20.5s-7.5-4.6-9-9.6C2 7.5 4 4.5 7.2 4.5c1.9 0 3.4 1 4.8 3 1.4-2 2.9-3 4.8-3 3.2 0 5.2 3 4.2 6.4-1.5 5-9 9.6-9 9.6Z" />
  </svg>
)
