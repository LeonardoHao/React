import { useEffect, useState } from 'react'
import { api } from '../api.js'

/**
 * CRUD genérico.
 * recurso: segmento da URL da API (ex.: 'vagas')
 * campos:  [{ name, label, type, required, options, placeholder, full }]
 * colunas: [{ titulo, valor: (item) => ReactNode }]
 */
export default function CrudPage({ recurso, titulo, singular, campos, colunas, valoresIniciais, paraFormulario, paraEnvio, recursoListagem, onSessaoExpirada }) {
  const [itens, setItens] = useState([])
  const [form, setForm] = useState(valoresIniciais)
  const [editandoId, setEditandoId] = useState(null)
  const [aberto, setAberto] = useState(false)
  const [erro, setErro] = useState('')
  const [carregando, setCarregando] = useState(true)

  function falhou(e) {
    if (e.status === 401 && onSessaoExpirada) return onSessaoExpirada()
    setErro(e.message)
  }

  async function carregar() {
    setCarregando(true)
    try {
      setItens(await api.listar(recursoListagem ?? recurso))
      setErro('')
    } catch (e) {
      falhou(e)
    } finally {
      setCarregando(false)
    }
  }

  useEffect(() => { carregar() }, [recurso])

  function novo() {
    setEditandoId(null)
    setForm(valoresIniciais)
    setErro('')
    setAberto(true)
  }

  function editar(item) {
    setEditandoId(item.id)
    setForm(paraFormulario ? paraFormulario(item) : { ...valoresIniciais, ...item })
    setErro('')
    setAberto(true)
  }

  async function salvar(e) {
    e.preventDefault()
    setErro('')
    const dados = paraEnvio ? paraEnvio(form) : form
    try {
      if (editandoId) await api.atualizar(recurso, editandoId, dados)
      else await api.criar(recurso, dados)
      setAberto(false)
      carregar()
    } catch (err) {
      falhou(err)
    }
  }

  async function excluir(item) {
    if (!window.confirm(`Excluir este registro de ${singular}?`)) return
    try {
      await api.excluir(recurso, item.id)
      carregar()
    } catch (err) {
      falhou(err)
    }
  }

  const set = (name, valor) => setForm({ ...form, [name]: valor })

  return (
    <section>
      <div className="cabecalho-secao">
        <h2>{titulo}</h2>
        <button className="btn btn-auto" onClick={novo}>Novo {singular}</button>
      </div>

      {erro && !aberto && <p className="erro" role="alert">{erro}</p>}

      <div className="tabela-wrap">
        <table>
          <thead>
            <tr>
              {colunas.map((c) => <th key={c.titulo}>{c.titulo}</th>)}
              <th className="acoes-col">Ações</th>
            </tr>
          </thead>
          <tbody>
            {carregando && <tr><td colSpan={colunas.length + 1} className="vazio">Carregando…</td></tr>}
            {!carregando && itens.length === 0 && (
              <tr><td colSpan={colunas.length + 1} className="vazio">
                Nenhum registro ainda. Clique em “Novo {singular}” para cadastrar o primeiro.
              </td></tr>
            )}
            {itens.map((item) => (
              <tr key={item.id}>
                {colunas.map((c) => <td key={c.titulo}>{c.valor(item)}</td>)}
                <td className="acoes">
                  <button className="link-btn" onClick={() => editar(item)}>Editar</button>
                  <button className="link-btn perigo" onClick={() => excluir(item)}>Excluir</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {aberto && (
        <div className="overlay" onClick={() => setAberto(false)}>
          <form className="modal" onClick={(e) => e.stopPropagation()} onSubmit={salvar}>
            <h3>{editandoId ? `Editar ${singular}` : `Novo ${singular}`}</h3>

            <div className="grade-form">
              {campos.map((c) => (
                <div key={c.name} className={c.full ? 'full' : ''}>
                  <label htmlFor={`f-${c.name}`}>{c.label}</label>
                  {c.type === 'select' ? (
                    <select id={`f-${c.name}`} value={form[c.name] ?? ''} required={c.required}
                            onChange={(e) => set(c.name, e.target.value)}>
                      <option value="">Selecione…</option>
                      {c.options.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
                    </select>
                  ) : c.type === 'textarea' ? (
                    <textarea id={`f-${c.name}`} rows={4} value={form[c.name] ?? ''} required={c.required}
                              onChange={(e) => set(c.name, e.target.value)} />
                  ) : c.type === 'checkbox' ? (
                    <label className="check">
                      <input id={`f-${c.name}`} type="checkbox" checked={!!form[c.name]}
                             onChange={(e) => set(c.name, e.target.checked)} />
                      {c.checkLabel}
                    </label>
                  ) : (
                    <input id={`f-${c.name}`} type={c.type || 'text'} step={c.type === 'number' ? '0.01' : undefined}
                           placeholder={c.placeholder} value={form[c.name] ?? ''}
                           required={c.required && !(editandoId && c.opcionalNaEdicao)}
                           onChange={(e) => set(c.name, e.target.value)} />
                  )}
                </div>
              ))}
            </div>

            {erro && <p className="erro" role="alert">{erro}</p>}

            <div className="modal-acoes">
              <button type="button" className="btn-sec" onClick={() => setAberto(false)}>Cancelar</button>
              <button type="submit" className="btn btn-auto">Salvar</button>
            </div>
          </form>
        </div>
      )}
    </section>
  )
}
