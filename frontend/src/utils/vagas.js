export const MODALIDADES = [
  { value: 'PRESENCIAL', label: 'Presencial' },
  { value: 'HIBRIDO', label: 'Híbrido' },
  { value: 'REMOTO', label: 'Remoto' },
]
export const CONTRATOS = [
  { value: 'CLT', label: 'CLT' },
  { value: 'PJ', label: 'PJ' },
  { value: 'ESTAGIO', label: 'Estágio' },
  { value: 'TEMPORARIO', label: 'Temporário' },
  { value: 'JOVEM_APRENDIZ', label: 'Jovem aprendiz' },
]
export const JORNADAS = [
  { value: 'INTEGRAL', label: 'Integral' },
  { value: 'MEIO_PERIODO', label: 'Meio período' },
  { value: 'ESCALA', label: 'Escala/turnos' },
  { value: 'FLEXIVEL', label: 'Horário flexível' },
]

export const rotulo = (lista, valor, padrao = '') => lista.find((i) => i.value === valor)?.label ?? padrao

export const dinheiro = (v, casas = 2) =>
  v == null ? '—' : Number(v).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL', minimumFractionDigits: casas, maximumFractionDigits: casas })

export const normalizar = (t = '') => t.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '')

export function iniciais(nome = '') {
  const ignorar = new Set(['de', 'da', 'do', 'das', 'dos', 'e', 's.a.', 'ltda', 'ltda.', 'sa'])
  const p = nome.split(/\s+/).filter((w) => w && !ignorar.has(w.toLowerCase()))
  return ((p[0]?.[0] ?? '?') + (p[1]?.[0] ?? '')).toUpperCase()
}

export function tempoRelativo(iso) {
  if (!iso) return ''
  const dias = Math.floor((Date.now() - new Date(iso).getTime()) / 86400000)
  if (dias <= 0) return 'Publicada hoje'
  if (dias === 1) return 'Publicada ontem'
  if (dias < 30) return `Publicada há ${dias} dias`
  return `Publicada em ${new Date(iso).toLocaleDateString('pt-BR', { day: 'numeric', month: 'short' })}`
}
