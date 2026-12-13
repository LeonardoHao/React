/**
 * Regras de cálculo trabalhista (CLT) - tabelas de 2026.
 * Funções puras: não dependem de React nem da API.
 * Os valores são ESTIMATIVAS; convenção coletiva, médias de variáveis e a folha real da empresa podem alterar o resultado.
 */

export const TABELAS = {
  ano: 2026,
  // INSS empregado (progressivo): salário mínimo R$ 1.621,00 | teto R$ 8.475,55
  inss: [
    { ate: 1621.0, aliq: 0.075 },
    { ate: 2902.84, aliq: 0.09 },
    { ate: 4354.27, aliq: 0.12 },
    { ate: 8475.55, aliq: 0.14 },
  ],
  // IRRF mensal (tabela progressiva) + redutor da Lei 15.270/2025
  irrf: [
    { ate: 2428.8, aliq: 0, deduzir: 0 },
    { ate: 2826.65, aliq: 0.075, deduzir: 182.16 },
    { ate: 3751.05, aliq: 0.15, deduzir: 394.16 },
    { ate: 4664.68, aliq: 0.225, deduzir: 675.49 },
    { ate: Infinity, aliq: 0.275, deduzir: 908.73 },
  ],
  deducaoDependente: 189.59,
  descontoSimplificado: 607.2,
  reducao: { isencaoAte: 5000, fimEm: 7350, max: 312.89, a: 978.62, b: 0.133145 },
}

export const brl = (v) => (v ?? 0).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })
const r2 = (n) => Math.round((n + Number.EPSILON) * 100) / 100

/* ---------- Impostos ---------- */
export function calcINSS(base) {
  let anterior = 0
  let total = 0
  for (const f of TABELAS.inss) {
    if (base > anterior) total += (Math.min(base, f.ate) - anterior) * f.aliq
    anterior = f.ate
  }
  return r2(total)
}

export function calcIRRF(rendimento, inss, dependentes = 0) {
  const t = TABELAS
  const deducaoLegal = inss + dependentes * t.deducaoDependente
  const deducao = Math.max(deducaoLegal, t.descontoSimplificado) // usa a mais vantajosa
  const base = Math.max(0, rendimento - deducao)
  const faixa = t.irrf.find((f) => base <= f.ate)
  const bruto = Math.max(0, base * faixa.aliq - faixa.deduzir)

  let reducao = 0
  if (rendimento <= t.reducao.isencaoAte) reducao = Math.min(bruto, t.reducao.max)
  else if (rendimento < t.reducao.fimEm) reducao = Math.max(0, t.reducao.a - t.reducao.b * rendimento)

  return r2(Math.max(0, bruto - reducao))
}

/* ---------- Datas (sempre em UTC, formato yyyy-mm-dd) ---------- */
const MS = 86400000
const D = (s) => new Date(`${s}T00:00:00Z`)
const addDays = (d, n) => new Date(d.getTime() + n * MS)
const ultimoDia = (y, m0) => new Date(Date.UTC(y, m0 + 1, 0)).getUTCDate()

function addMonths(d, n) {
  const t = d.getUTCMonth() + n
  const y = d.getUTCFullYear() + Math.floor(t / 12)
  const m = ((t % 12) + 12) % 12
  return new Date(Date.UTC(y, m, Math.min(d.getUTCDate(), ultimoDia(y, m))))
}

function anosCompletos(adm, fim) {
  let a = fim.getUTCFullYear() - adm.getUTCFullYear()
  if (addMonths(adm, a * 12) > fim) a--
  return Math.max(0, a)
}

/** Meses (avos) de 13º no ano: conta o mês com 15 dias ou mais trabalhados. */
function avos13Ano(adm, fim, ano) {
  let n = 0
  for (let m = 0; m < 12; m++) {
    const iniMes = new Date(Date.UTC(ano, m, 1))
    const fimMes = new Date(Date.UTC(ano, m, ultimoDia(ano, m)))
    const a = adm > iniMes ? adm : iniMes
    const b = fim < fimMes ? fim : fimMes
    if (b >= a && (b - a) / MS + 1 >= 15) n++
  }
  return n
}

function avos13Total(adm, demissao, fimProjetado) {
  let total = 0
  for (let y = demissao.getUTCFullYear(); y <= fimProjetado.getUTCFullYear(); y++) {
    total += avos13Ano(adm, fimProjetado, y)
  }
  return total
}

/** Avos de férias proporcionais desde o último aniversário de admissão. */
function avosFerias(adm, fimProjetado) {
  const ini = addMonths(adm, anosCompletos(adm, fimProjetado) * 12)
  const fimExclusivo = addDays(fimProjetado, 1)
  let m = 0
  while (m < 12 && addMonths(ini, m + 1) <= fimExclusivo) m++
  const resto = (fimExclusivo - addMonths(ini, m)) / MS
  if (resto >= 15 && m < 12) m++
  return m
}

const linha = (rotulo, valor, detalhe) => ({ rotulo, valor: r2(valor), detalhe })
const soma = (itens) => r2(itens.reduce((s, i) => s + i.valor, 0))

/* ---------- Rescisão ---------- */
export function calcularRescisao(d) {
  const rem = d.salario + (d.adicionais || 0)
  const dep = d.dependentes || 0
  const adm = D(d.admissao)
  const dem = D(d.demissao)

  const justa = d.motivo === 'justa_causa'
  const semJusta = d.motivo === 'sem_justa_causa'
  const acordo = d.motivo === 'acordo'
  const pedido = d.motivo === 'pedido_demissao'

  const anos = anosCompletos(adm, dem)
  const diasAviso = Math.min(90, 30 + 3 * anos) // Lei 12.506/2011
  const indenizado = (semJusta || acordo) && d.aviso === 'indenizado'
  const naoCumprido = pedido && d.aviso === 'nao_cumprido'
  const fator = acordo ? 0.5 : 1 // acordo (art. 484-A): aviso indenizado pela metade
  const diasProjetados = indenizado ? Math.round(diasAviso * fator) : 0
  const fimProjetado = addDays(dem, diasProjetados)

  // Saldo de salário (base de 30 dias)
  const mesmoMesAdm = adm.getUTCFullYear() === dem.getUTCFullYear() && adm.getUTCMonth() === dem.getUTCMonth()
  const ultimoDoMes = dem.getUTCDate() === ultimoDia(dem.getUTCFullYear(), dem.getUTCMonth())
  let diasSaldo = Math.min(dem.getUTCDate(), 30)
  if (mesmoMesAdm) diasSaldo = Math.min(dem.getUTCDate() - adm.getUTCDate() + 1, 30)
  else if (ultimoDoMes) diasSaldo = 30
  const saldo = (rem / 30) * diasSaldo

  const proventos = [linha('Saldo de salário', saldo, `${diasSaldo} dia(s) trabalhado(s) no mês`)]
  const descontos = []

  let valorAviso = 0
  if (indenizado) {
    valorAviso = (rem / 30) * diasAviso * fator
    proventos.push(linha('Aviso prévio indenizado', valorAviso, `${diasAviso} dias${acordo ? ' (pago pela metade no acordo)' : ''}`))
  }

  let v13 = 0
  let avos13 = 0
  if (!justa) {
    avos13 = avos13Total(adm, dem, fimProjetado)
    v13 = (rem / 12) * avos13
    proventos.push(linha('13º salário proporcional', v13, `${avos13}/12 avos`))
  }

  const vencidas = Number(d.feriasVencidas) || 0
  if (vencidas > 0) {
    proventos.push(linha('Férias vencidas', rem * vencidas, `${vencidas} período(s) completo(s)`))
    proventos.push(linha('1/3 constitucional sobre férias vencidas', (rem * vencidas) / 3, ''))
  }

  let avosF = 0
  if (!justa) {
    avosF = avosFerias(adm, fimProjetado)
    const vf = (rem / 12) * avosF
    proventos.push(linha('Férias proporcionais', vf, `${avosF}/12 avos`))
    proventos.push(linha('1/3 constitucional sobre férias proporcionais', vf / 3, ''))
  }

  // Descontos: férias e aviso indenizados não sofrem INSS/IRRF; saldo e 13º sim (calculados separadamente)
  const inssSaldo = calcINSS(saldo)
  descontos.push(linha('INSS sobre saldo de salário', inssSaldo, ''))
  descontos.push(linha('IRRF sobre saldo de salário', calcIRRF(saldo, inssSaldo, dep), ''))
  if (v13 > 0) {
    const inss13 = calcINSS(v13)
    descontos.push(linha('INSS sobre 13º salário', inss13, ''))
    descontos.push(linha('IRRF sobre 13º salário', calcIRRF(v13, inss13, dep), ''))
  }
  if (naoCumprido) descontos.push(linha('Aviso prévio não cumprido', rem, 'desconto de 30 dias'))

  const totalProventos = soma(proventos)
  const totalDescontos = soma(descontos)

  // FGTS (estimativa)
  const meses = Math.max(0, (dem - adm) / MS / 30.4)
  const saldoInformado = Number(d.saldoFgts) > 0
  const saldoFgts = saldoInformado ? Number(d.saldoFgts) : rem * 0.08 * meses
  const depositoRescisorio = 0.08 * (saldo + valorAviso + v13)
  const baseMulta = saldoFgts + depositoRescisorio
  const pctMulta = semJusta ? 0.4 : acordo ? 0.2 : 0
  const multa = baseMulta * pctMulta
  const saque = semJusta ? baseMulta + multa : acordo ? baseMulta * 0.8 + multa : 0

  const notas = []
  if (!saldoInformado && pctMulta > 0) notas.push('Saldo do FGTS estimado em 8% da remuneração por mês trabalhado. Informe o saldo do extrato para um valor mais exato.')
  if (justa) notas.push('Na justa causa não há 13º proporcional, férias proporcionais, aviso prévio, multa nem saque do FGTS.')
  if (pedido) notas.push('No pedido de demissão não há multa de 40% nem saque do FGTS.')
  if (acordo) notas.push('No acordo (art. 484-A) o aviso prévio indenizado e a multa do FGTS são pela metade, e o saque é de 80% do saldo. Não dá direito ao seguro-desemprego.')
  notas.push('Estimativa para conferência. A rescisão oficial pode variar conforme convenção coletiva, médias de horas extras e outros adicionais.')

  return {
    proventos, descontos, totalProventos, totalDescontos,
    liquido: r2(totalProventos - totalDescontos),
    fgts: { saldo: r2(saldoFgts), depositoRescisorio: r2(depositoRescisorio), pctMulta, multa: r2(multa), saque: r2(saque), estimado: !saldoInformado },
    notas,
  }
}

/* ---------- 13º salário ---------- */
export function calcularDecimoTerceiro(d) {
  const rem = d.salario + (d.adicionais || 0)
  const bruto = r2((rem / 12) * d.meses)
  const inss = calcINSS(bruto)
  const irrf = calcIRRF(bruto, inss, d.dependentes || 0)
  const parcela1 = r2(bruto / 2)
  const parcela2 = r2(bruto - inss - irrf - parcela1)
  return { bruto, inss, irrf, parcela1, parcela2, liquido: r2(parcela1 + parcela2) }
}

/* ---------- Férias ---------- */
export function diasDeDireito(faltas) {
  if (faltas <= 5) return 30
  if (faltas <= 14) return 24
  if (faltas <= 23) return 18
  if (faltas <= 32) return 12
  return 0
}

export function calcularFerias(d) {
  const rem = d.salario + (d.adicionais || 0)
  const direito = diasDeDireito(d.faltas || 0)
  const maxVenda = Math.floor(direito / 3)
  const vendidos = Math.min(Math.max(0, d.diasVendidos || 0), maxVenda)
  const gozados = direito - vendidos
  const valorDia = rem / 30

  const ferias = r2(valorDia * gozados)
  const terco = r2(ferias / 3)
  const abono = r2(valorDia * vendidos)
  const tercoAbono = r2(abono / 3)

  const tributavel = ferias + terco
  const inss = calcINSS(tributavel)
  const irrf = calcIRRF(tributavel, inss, d.dependentes || 0)

  return {
    direito, gozados, vendidos, maxVenda,
    ferias, terco, abono, tercoAbono, inss, irrf,
    liquido: r2(tributavel - inss - irrf + abono + tercoAbono),
  }
}
