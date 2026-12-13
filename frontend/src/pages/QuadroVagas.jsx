import { useEffect, useMemo, useState } from 'react'
import { api } from '../api.js'
import { Lupa, Pino, Relogio, Coracao, Fechar } from '../components/Icones.jsx'
import { CONTRATOS, JORNADAS, MODALIDADES, rotulo, dinheiro, normalizar, iniciais, tempoRelativo } from '../utils/vagas.js'

const lerLS = (chave, padrao) => { try { const v = localStorage.getItem(chave); return v ? JSON.parse(v) : padrao } catch { return padrao } }
const gravarLS = (chave, valor) => { try { localStorage.setItem(chave, JSON.stringify(valor)) } catch { /* sem armazenamento */ } }

const FILTROS_VAZIOS = { busca: '', cidade: '', contratos: [], jornadas: [], modalidades: [], min: 0, max: null, favoritas: false }

/* Grupo de caixinhas de seleção */
function GrupoFiltro({ titulo, opcoes, selecionados, onAlternar }) {
  return (
    <fieldset className="filtro-grupo">
      <legend>{titulo}</legend>
      {opcoes.map((o) => (
        <label className="filtro-op" key={o.value}>
          <input type="checkbox" checked={selecionados.includes(o.value)} onChange={() => onAlternar(o.value)} />
          <span>{o.label}</span>
        </label>
      ))}
    </fieldset>
  )
}

export default function QuadroVagas({ usuario, onCalculadoras }) {
  const dono = usuario ? `u${usuario.id}` : 'visitante'
  const [vagas, setVagas] = useState([])
  const [carregando, setCarregando] = useState(true)
  const [erro, setErro] = useState('')
  const [f, setF] = useState(FILTROS_VAZIOS)
  const [favoritas, setFavoritas] = useState(() => lerLS(`clt:fav:${dono}`, []))
  const [candidaturas, setCandidaturas] = useState(() => lerLS(`clt:cand:${dono}`, []))
  const [detalhe, setDetalhe] = useState(null)
  const [filtrosAbertos, setFiltrosAbertos] = useState(false)

  useEffect(() => {
    api.listar('vagas')
      .then((lista) => setVagas(lista.filter((v) => v.ativa)))
      .catch((e) => setErro(e.message))
      .finally(() => setCarregando(false))
  }, [])

  const cidades = useMemo(() => [...new Set(vagas.map((v) => v.cidade).filter(Boolean))].sort(), [vagas])
  const teto = useMemo(() => Math.max(10000, Math.ceil(Math.max(0, ...vagas.map((v) => Number(v.salario) || 0)) / 1000) * 1000), [vagas])
  const maxAtual = f.max ?? teto
  const salarioAtivo = f.min > 0 || maxAtual < teto

  /* Histograma da faixa salarial */
  const barras = useMemo(() => {
    const n = 28
    const cont = Array(n).fill(0)
    vagas.forEach((v) => { if (v.salario != null) cont[Math.min(n - 1, Math.floor((v.salario / teto) * n))]++ })
    const topo = Math.max(1, ...cont)
    return cont.map((c, i) => ({ altura: Math.max(6, (c / topo) * 100), dentro: ((i + 0.5) / n) * teto >= f.min && ((i + 0.5) / n) * teto <= maxAtual }))
  }, [vagas, teto, f.min, maxAtual])

  const lista = useMemo(() => vagas.filter((v) => {
    const termo = normalizar(f.busca.trim())
    if (termo && !normalizar(`${v.titulo} ${v.empregador?.razaoSocial ?? ''} ${v.cidade ?? ''}`).includes(termo)) return false
    if (f.cidade && v.cidade !== f.cidade) return false
    if (f.contratos.length && !f.contratos.includes(v.tipoContrato || 'CLT')) return false
    if (f.jornadas.length && !f.jornadas.includes(v.jornada || 'INTEGRAL')) return false
    if (f.modalidades.length && !f.modalidades.includes(v.modalidade)) return false
    if (salarioAtivo && (v.salario == null || v.salario < f.min || v.salario > maxAtual)) return false
    if (f.favoritas && !favoritas.includes(v.id)) return false
    return true
  }), [vagas, f, favoritas, salarioAtivo, maxAtual])

  const alternar = (campo) => (valor) =>
    setF({ ...f, [campo]: f[campo].includes(valor) ? f[campo].filter((x) => x !== valor) : [...f[campo], valor] })

  function favoritar(id) {
    const novas = favoritas.includes(id) ? favoritas.filter((x) => x !== id) : [...favoritas, id]
    setFavoritas(novas)
    gravarLS(`clt:fav:${dono}`, novas)
  }

  function candidatar(id) {
    const novas = [...new Set([...candidaturas, id])]
    setCandidaturas(novas)
    gravarLS(`clt:cand:${dono}`, novas)
  }

  const confirmarNumero = (campo) => (e) => {
    const n = Math.max(0, Number(e.target.value) || 0)
    if (campo === 'min') setF({ ...f, min: Math.min(n, maxAtual - 100) })
    else setF({ ...f, max: Math.min(Math.max(n, f.min + 100), teto) })
  }

  /* Chips dos filtros ativos */
  const chips = []
  if (f.cidade) chips.push({ id: 'cidade', texto: f.cidade, remover: () => setF({ ...f, cidade: '' }) })
  if (salarioAtivo) chips.push({ id: 'salario', texto: `${dinheiro(f.min, 0)} – ${dinheiro(maxAtual, 0)}`, remover: () => setF({ ...f, min: 0, max: null }) })
  if (f.favoritas) chips.push({ id: 'fav', texto: 'Favoritas', remover: () => setF({ ...f, favoritas: false }) })

  const cards = lista.map((v) => {
    const empresa = v.empregador?.razaoSocial ?? ''
    const candidatado = candidaturas.includes(v.id)
    const publicada = tempoRelativo(v.criadoEm)
    return (
      <article key={v.id} className={`vaga-card cor-${v.id % 5}`}>
        <p className="vaga-salario">
          {v.salario != null ? <>{dinheiro(v.salario, 0)}<span>/mês</span></> : 'A combinar'}
        </p>
        <div className="vaga-meio">
          <div>
            <h3>{v.titulo}</h3>
            <p>{empresa}</p>
          </div>
          <div className="logo-empresa" aria-hidden="true">{iniciais(empresa)}</div>
        </div>
        <ul className="vaga-info">
          {v.cidade && <li><Pino /> {v.cidade}</li>}
          {publicada && <li><Relogio /> {publicada}</li>}
        </ul>
        <div className="vaga-tags">
          <span>{rotulo(CONTRATOS, v.tipoContrato, 'CLT')}</span>
          <span>{rotulo(MODALIDADES, v.modalidade, v.modalidade)}</span>
          <span>{rotulo(JORNADAS, v.jornada, 'Integral')}</span>
        </div>
        <div className="vaga-acoes">
          <button className="btn-escuro" onClick={() => setDetalhe(v)}>
            {candidatado ? 'Candidatura enviada ✓' : 'Candidatar-se'}
          </button>
          <button className="btn-fav" aria-pressed={favoritas.includes(v.id)}
                  aria-label={favoritas.includes(v.id) ? 'Remover dos favoritos' : 'Salvar nos favoritos'}
                  onClick={() => favoritar(v.id)}>
            <Coracao cheio={favoritas.includes(v.id)} />
          </button>
        </div>
      </article>
    )
  })

  const promo = (
    <aside key="promo" className="vaga-promo">
      <h3>Encontre sua <span>vaga dos sonhos</span></h3>
      <p>Compare salários e simule sua rescisão, 13º e férias antes de decidir.</p>
      <button className="btn-claro" onClick={onCalculadoras}>Abrir calculadoras</button>
    </aside>
  )
  cards.splice(Math.min(1, cards.length), 0, promo)

  return (
    <div className="quadro">
      <aside className={filtrosAbertos ? 'filtros aberto' : 'filtros'} aria-label="Filtros">
        <div className="filtros-topo">
          <h2>Filtros</h2>
          <button className="link-btn" onClick={() => setF(FILTROS_VAZIOS)}>Limpar tudo</button>
        </div>

        <GrupoFiltro titulo="Tipo de contrato" opcoes={CONTRATOS} selecionados={f.contratos} onAlternar={alternar('contratos')} />

        <fieldset className="filtro-grupo">
          <legend>Faixa salarial</legend>
          <div className="histo" aria-hidden="true">
            {barras.map((b, i) => <span key={i} className={b.dentro ? 'dentro' : ''} style={{ height: `${b.altura}%` }} />)}
          </div>
          <div className="faixa">
            <input type="range" min="0" max={teto} step="100" value={f.min} aria-label="Salário mínimo"
                   onChange={(e) => setF({ ...f, min: Math.min(Number(e.target.value), maxAtual - 100) })} />
            <input type="range" min="0" max={teto} step="100" value={maxAtual} aria-label="Salário máximo"
                   onChange={(e) => setF({ ...f, max: Math.max(Number(e.target.value), f.min + 100) })} />
          </div>
          <div className="faixa-campos">
            <label><span>R$</span><input type="number" key={`min-${f.min}`} defaultValue={f.min} min="0" step="100" aria-label="Mínimo"
                   onBlur={confirmarNumero('min')} onKeyDown={(e) => e.key === 'Enter' && e.currentTarget.blur()} /></label>
            <label><span>R$</span><input type="number" key={`max-${maxAtual}`} defaultValue={maxAtual} min="0" step="100" aria-label="Máximo"
                   onBlur={confirmarNumero('max')} onKeyDown={(e) => e.key === 'Enter' && e.currentTarget.blur()} /></label>
          </div>
        </fieldset>

        <GrupoFiltro titulo="Jornada" opcoes={JORNADAS} selecionados={f.jornadas} onAlternar={alternar('jornadas')} />
        <GrupoFiltro titulo="Modalidade" opcoes={MODALIDADES} selecionados={f.modalidades} onAlternar={alternar('modalidades')} />

        <fieldset className="filtro-grupo">
          <legend>Cidade</legend>
          <select value={f.cidade} onChange={(e) => setF({ ...f, cidade: e.target.value })} aria-label="Cidade">
            <option value="">Todas as cidades</option>
            {cidades.map((c) => <option key={c} value={c}>{c}</option>)}
          </select>
        </fieldset>

        <label className="filtro-op">
          <input type="checkbox" checked={f.favoritas} onChange={(e) => setF({ ...f, favoritas: e.target.checked })} />
          <span>Somente favoritas ({favoritas.length})</span>
        </label>
      </aside>

      <section className="quadro-corpo">
        <div className="busca-barra">
          <span className="busca-icone"><Lupa width={24} height={24} /></span>
          <input className="busca-input" type="text" placeholder="Busque por cargo, empresa ou cidade"
                 value={f.busca} onChange={(e) => setF({ ...f, busca: e.target.value })} aria-label="Buscar vagas" />
          <button className="btn-filtros" onClick={() => setFiltrosAbertos(!filtrosAbertos)}>
            {filtrosAbertos ? 'Ocultar filtros' : 'Filtros'}
          </button>
        </div>

        <div className="chips-linha">
          <p className="contagem">{carregando ? 'Carregando vagas…' : `${lista.length} ${lista.length === 1 ? 'vaga encontrada' : 'vagas encontradas'}`}</p>
          <div className="chips">
            {chips.map((c) => (
              <span className="chip" key={c.id}>
                {c.texto}
                <button onClick={c.remover} aria-label={`Remover filtro ${c.texto}`}><Fechar /></button>
              </span>
            ))}
          </div>
        </div>

        {erro && <p className="erro" role="alert">{erro}</p>}

        {!carregando && lista.length === 0 ? (
          <div className="sem-vagas">
            <p>Nenhuma vaga com esses filtros.</p>
            <button className="btn-escuro" onClick={() => setF(FILTROS_VAZIOS)}>Limpar filtros</button>
          </div>
        ) : (
          <div className="vagas-grid">{cards}</div>
        )}
      </section>

      {detalhe && (
        <div className="overlay" onClick={() => setDetalhe(null)}>
          <div className="modal" role="dialog" aria-modal="true" aria-label={detalhe.titulo} onClick={(e) => e.stopPropagation()}>
            <p className="detalhe-empresa">{detalhe.empregador?.razaoSocial}{detalhe.cidade ? ` · ${detalhe.cidade}` : ''}</p>
            <h3>{detalhe.titulo}</h3>
            <p className="detalhe-salario">{detalhe.salario != null ? `${dinheiro(detalhe.salario, 0)}/mês` : 'Salário a combinar'}</p>
            <div className="vaga-tags">
              <span>{rotulo(CONTRATOS, detalhe.tipoContrato, 'CLT')}</span>
              <span>{rotulo(MODALIDADES, detalhe.modalidade, detalhe.modalidade)}</span>
              <span>{rotulo(JORNADAS, detalhe.jornada, 'Integral')}</span>
            </div>
            <p className="detalhe-desc">{detalhe.descricao}</p>
            {!usuario && <p className="nota">Entre na sua conta para enviar candidaturas.</p>}
            <div className="modal-acoes">
              <button className="btn-sec" onClick={() => setDetalhe(null)}>Fechar</button>
              {candidaturas.includes(detalhe.id) ? (
                <button className="btn btn-auto" disabled>Candidatura enviada ✓</button>
              ) : (
                <button className="btn btn-auto" disabled={!usuario} onClick={() => candidatar(detalhe.id)}>Enviar candidatura</button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
