import { useState } from 'react'
import { brl, calcularRescisao, calcularDecimoTerceiro, calcularFerias, diasDeDireito } from '../utils/calculos.js'

const SUBABAS = [
  { id: 'rescisao', rotulo: 'Rescisão' },
  { id: 'decimo', rotulo: '13º salário' },
  { id: 'ferias', rotulo: 'Férias' },
]

const MOTIVOS = [
  { value: 'sem_justa_causa', label: 'Demissão sem justa causa' },
  { value: 'pedido_demissao', label: 'Pedido de demissão' },
  { value: 'acordo', label: 'Acordo entre as partes (art. 484-A)' },
  { value: 'justa_causa', label: 'Demissão por justa causa' },
]

const OPCOES_AVISO = {
  sem_justa_causa: [{ value: 'trabalhado', label: 'Trabalhado' }, { value: 'indenizado', label: 'Indenizado (a empresa dispensa)' }],
  acordo: [{ value: 'trabalhado', label: 'Trabalhado' }, { value: 'indenizado', label: 'Indenizado (a empresa dispensa)' }],
  pedido_demissao: [{ value: 'trabalhado', label: 'Trabalhado' }, { value: 'nao_cumprido', label: 'Não cumprido por mim' }],
  justa_causa: [],
}

/* ---------- Peças de interface ---------- */
function Campo({ id, label, children, dica }) {
  return (
    <div className="campo">
      <label htmlFor={id}>{label}</label>
      {children}
      {dica && <small className="dica">{dica}</small>}
    </div>
  )
}

function Linhas({ itens }) {
  return itens.filter((i) => i.valor > 0).map((i) => (
    <div className="linha-res" key={i.rotulo}>
      <span>{i.rotulo}{i.detalhe ? <small> · {i.detalhe}</small> : null}</span>
      <strong>{brl(i.valor)}</strong>
    </div>
  ))
}

function Liquido({ rotulo, valor }) {
  return (
    <div className="liquido">
      <span>{rotulo}</span>
      <strong>{brl(valor)}</strong>
    </div>
  )
}

/* ---------- Dados comuns (preenchidos uma vez) ---------- */
function DadosBase({ base, setBase }) {
  const set = (k) => (e) => setBase({ ...base, [k]: e.target.value })
  return (
    <div className="calc-card">
      <h3>Seus dados</h3>
      <div className="grade-form">
        <Campo id="salario" label="Salário bruto mensal (R$)">
          <input id="salario" type="number" min="0" step="0.01" placeholder="3000,00" value={base.salario} onChange={set('salario')} />
        </Campo>
        <Campo id="adicionais" label="Média de adicionais (R$)" dica="Horas extras, comissões, adicional noturno… (opcional)">
          <input id="adicionais" type="number" min="0" step="0.01" placeholder="0,00" value={base.adicionais} onChange={set('adicionais')} />
        </Campo>
        <Campo id="dependentes" label="Dependentes (para o IR)">
          <input id="dependentes" type="number" min="0" step="1" value={base.dependentes} onChange={set('dependentes')} />
        </Campo>
      </div>
    </div>
  )
}

const numeros = (base) => ({
  salario: parseFloat(base.salario) || 0,
  adicionais: parseFloat(base.adicionais) || 0,
  dependentes: parseInt(base.dependentes, 10) || 0,
})

/* ---------- Rescisão ---------- */
function Rescisao({ base }) {
  const [f, setF] = useState({ admissao: '', demissao: '', motivo: 'sem_justa_causa', aviso: 'indenizado', feriasVencidas: '0', saldoFgts: '' })
  const [res, setRes] = useState(null)
  const [erro, setErro] = useState('')
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value })

  const opcoes = OPCOES_AVISO[f.motivo]
  const mudarMotivo = (e) => {
    const motivo = e.target.value
    const ops = OPCOES_AVISO[motivo]
    setF({ ...f, motivo, aviso: ops.some((o) => o.value === f.aviso) ? f.aviso : ops[0]?.value ?? '' })
  }

  function calcular(e) {
    e.preventDefault()
    const n = numeros(base)
    if (n.salario <= 0) return setErro('Informe o salário bruto mensal.')
    if (!f.admissao || !f.demissao) return setErro('Informe as datas de admissão e de desligamento.')
    if (f.demissao < f.admissao) return setErro('A data de desligamento não pode ser anterior à admissão.')
    setErro('')
    setRes(calcularRescisao({ ...n, ...f, saldoFgts: parseFloat(f.saldoFgts) || 0 }))
  }

  return (
    <div className="calc-layout">
      <form className="calc-card" onSubmit={calcular}>
        <h3>Dados do contrato</h3>
        <div className="grade-form">
          <Campo id="admissao" label="Data de admissão">
            <input id="admissao" type="date" value={f.admissao} onChange={set('admissao')} />
          </Campo>
          <Campo id="demissao" label="Último dia de trabalho">
            <input id="demissao" type="date" value={f.demissao} onChange={set('demissao')} />
          </Campo>
          <div className="full">
            <Campo id="motivo" label="Motivo do desligamento">
              <select id="motivo" value={f.motivo} onChange={mudarMotivo}>
                {MOTIVOS.map((m) => <option key={m.value} value={m.value}>{m.label}</option>)}
              </select>
            </Campo>
          </div>
          {opcoes.length > 0 && (
            <Campo id="aviso" label="Aviso prévio">
              <select id="aviso" value={f.aviso} onChange={set('aviso')}>
                {opcoes.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
              </select>
            </Campo>
          )}
          <Campo id="vencidas" label="Férias vencidas">
            <select id="vencidas" value={f.feriasVencidas} onChange={set('feriasVencidas')}>
              <option value="0">Nenhum período vencido</option>
              <option value="1">1 período vencido</option>
              <option value="2">2 períodos vencidos</option>
            </select>
          </Campo>
          <div className="full">
            <Campo id="fgts" label="Saldo do FGTS (R$)" dica="Opcional. Se não souber, estimamos pelo seu salário.">
              <input id="fgts" type="number" min="0" step="0.01" value={f.saldoFgts} onChange={set('saldoFgts')} />
            </Campo>
          </div>
        </div>
        {erro && <p className="erro" role="alert">{erro}</p>}
        <button className="btn" type="submit">Calcular rescisão</button>
      </form>

      <div className="calc-card resultado">
        {!res ? (
          <p className="vazio-res">Preencha os dados e clique em “Calcular rescisão” para ver o detalhamento.</p>
        ) : (
          <>
            <h3>Resultado</h3>
            <h4>Valores a receber</h4>
            <Linhas itens={res.proventos} />
            <div className="linha-res subtotal"><span>Total bruto</span><strong>{brl(res.totalProventos)}</strong></div>
            <h4>Descontos</h4>
            <Linhas itens={res.descontos} />
            <div className="linha-res subtotal"><span>Total de descontos</span><strong>{brl(res.totalDescontos)}</strong></div>
            <Liquido rotulo="Valor líquido da rescisão" valor={res.liquido} />

            {res.fgts.pctMulta > 0 && (
              <>
                <h4>FGTS (pago à parte)</h4>
                <div className="linha-res"><span>Saldo do FGTS{res.fgts.estimado ? <small> · estimado</small> : null}</span><strong>{brl(res.fgts.saldo)}</strong></div>
                <div className="linha-res"><span>Depósito sobre a rescisão (8%)</span><strong>{brl(res.fgts.depositoRescisorio)}</strong></div>
                <div className="linha-res"><span>Multa de {res.fgts.pctMulta * 100}%</span><strong>{brl(res.fgts.multa)}</strong></div>
                <div className="linha-res subtotal"><span>Valor liberado para saque</span><strong>{brl(res.fgts.saque)}</strong></div>
              </>
            )}
            {res.notas.map((n) => <p className="nota" key={n}>{n}</p>)}
          </>
        )}
      </div>
    </div>
  )
}

/* ---------- 13º salário ---------- */
function Decimo({ base }) {
  const [meses, setMeses] = useState('12')
  const [res, setRes] = useState(null)
  const [erro, setErro] = useState('')

  function calcular(e) {
    e.preventDefault()
    const n = numeros(base)
    if (n.salario <= 0) return setErro('Informe o salário bruto mensal.')
    setErro('')
    setRes(calcularDecimoTerceiro({ ...n, meses: parseInt(meses, 10) }))
  }

  return (
    <div className="calc-layout">
      <form className="calc-card" onSubmit={calcular}>
        <h3>Dados do 13º</h3>
        <Campo id="meses" label="Meses trabalhados no ano" dica="Conte o mês em que você trabalhou 15 dias ou mais.">
          <select id="meses" value={meses} onChange={(e) => setMeses(e.target.value)}>
            {Array.from({ length: 12 }, (_, i) => 12 - i).map((m) => (
              <option key={m} value={m}>{m} {m === 1 ? 'mês' : 'meses'}{m === 12 ? ' (ano completo)' : ''}</option>
            ))}
          </select>
        </Campo>
        {erro && <p className="erro" role="alert">{erro}</p>}
        <button className="btn" type="submit">Calcular 13º salário</button>
      </form>

      <div className="calc-card resultado">
        {!res ? (
          <p className="vazio-res">Preencha os dados e clique em “Calcular 13º salário”.</p>
        ) : (
          <>
            <h3>Resultado</h3>
            <div className="linha-res"><span>13º bruto</span><strong>{brl(res.bruto)}</strong></div>
            <div className="linha-res"><span>INSS</span><strong>− {brl(res.inss)}</strong></div>
            <div className="linha-res"><span>IRRF</span><strong>− {brl(res.irrf)}</strong></div>
            <h4>Como você recebe</h4>
            <div className="linha-res"><span>1ª parcela <small>· até 30/11, sem descontos</small></span><strong>{brl(res.parcela1)}</strong></div>
            <div className="linha-res"><span>2ª parcela <small>· até 20/12, com descontos</small></span><strong>{brl(res.parcela2)}</strong></div>
            <Liquido rotulo="Total líquido do 13º" valor={res.liquido} />
            <p className="nota">INSS e IR do 13º são calculados separadamente do salário e descontados na 2ª parcela. Estimativa para conferência.</p>
          </>
        )}
      </div>
    </div>
  )
}

/* ---------- Férias ---------- */
function Ferias({ base }) {
  const [faltas, setFaltas] = useState('0')
  const [vendidos, setVendidos] = useState('0')
  const [res, setRes] = useState(null)
  const [erro, setErro] = useState('')

  const direito = diasDeDireito(parseInt(faltas, 10) || 0)
  const maxVenda = Math.floor(direito / 3)

  function calcular(e) {
    e.preventDefault()
    const n = numeros(base)
    if (n.salario <= 0) return setErro('Informe o salário bruto mensal.')
    if (direito === 0) return setErro('Com mais de 32 faltas injustificadas no período aquisitivo, o direito a férias é perdido.')
    setErro('')
    setRes(calcularFerias({ ...n, faltas: parseInt(faltas, 10) || 0, diasVendidos: parseInt(vendidos, 10) || 0 }))
  }

  return (
    <div className="calc-layout">
      <form className="calc-card" onSubmit={calcular}>
        <h3>Dados das férias</h3>
        <div className="grade-form">
          <Campo id="faltas" label="Faltas injustificadas" dica={`Direito a ${direito} dias de férias.`}>
            <input id="faltas" type="number" min="0" step="1" value={faltas} onChange={(e) => setFaltas(e.target.value)} />
          </Campo>
          <Campo id="vendidos" label="Dias que quer vender" dica={`Abono pecuniário: até ${maxVenda} dias.`}>
            <input id="vendidos" type="number" min="0" max={maxVenda} step="1" value={vendidos} onChange={(e) => setVendidos(e.target.value)} />
          </Campo>
        </div>
        {erro && <p className="erro" role="alert">{erro}</p>}
        <button className="btn" type="submit">Calcular férias</button>
      </form>

      <div className="calc-card resultado">
        {!res ? (
          <p className="vazio-res">Preencha os dados e clique em “Calcular férias”.</p>
        ) : (
          <>
            <h3>Resultado</h3>
            <h4>{res.gozados} dias de descanso{res.vendidos > 0 ? ` + ${res.vendidos} dias vendidos` : ''}</h4>
            <Linhas itens={[
              { rotulo: 'Férias', valor: res.ferias, detalhe: `${res.gozados} dias` },
              { rotulo: '1/3 constitucional', valor: res.terco },
              { rotulo: 'Abono pecuniário', valor: res.abono, detalhe: `${res.vendidos} dias, isento` },
              { rotulo: '1/3 sobre o abono', valor: res.tercoAbono, detalhe: 'isento' },
            ]} />
            <h4>Descontos</h4>
            <Linhas itens={[
              { rotulo: 'INSS', valor: res.inss },
              { rotulo: 'IRRF', valor: res.irrf },
            ]} />
            {res.inss + res.irrf === 0 && <div className="linha-res"><span>Sem descontos</span><strong>{brl(0)}</strong></div>}
            <Liquido rotulo="Valor líquido das férias" valor={res.liquido} />
            <p className="nota">INSS e IR foram calculados só sobre as férias. Na folha real eles são somados aos demais rendimentos do mês, então o valor pode diferir um pouco. Estimativa para conferência.</p>
          </>
        )}
      </div>
    </div>
  )
}

/* ---------- Página ---------- */
export default function Calculadoras() {
  const [sub, setSub] = useState('rescisao')
  const [base, setBase] = useState({ salario: '', adicionais: '', dependentes: '0' })

  return (
    <section>
      <div className="cabecalho-secao">
        <div>
          <h2>Calculadoras trabalhistas</h2>
          <p className="sub-secao">Preencha com seus dados e veja quanto você tem a receber. Tabelas de INSS e IR de 2026.</p>
        </div>
      </div>

      <DadosBase base={base} setBase={setBase} />

      <div className="sub-abas" role="tablist">
        {SUBABAS.map((s) => (
          <button key={s.id} role="tab" aria-selected={sub === s.id}
                  className={sub === s.id ? 'sub-aba ativa' : 'sub-aba'} onClick={() => setSub(s.id)}>
            {s.rotulo}
          </button>
        ))}
      </div>

      {sub === 'rescisao' && <Rescisao base={base} />}
      {sub === 'decimo' && <Decimo base={base} />}
      {sub === 'ferias' && <Ferias base={base} />}
    </section>
  )
}
