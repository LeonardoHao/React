import { useEffect, useState } from 'react'
import { api, definirToken } from '../api.js'

/** Cada candidato vê e edita somente o próprio cadastro. */
export default function MinhaConta({ usuario, token, onAtualizado, onSair }) {
  const [f, setF] = useState({ nome: usuario.nome, email: usuario.email, telefone: usuario.telefone ?? '', cidade: usuario.cidade ?? '', senha: '' })
  const [erro, setErro] = useState('')
  const [ok, setOk] = useState('')
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value })

  const falhou = (e) => (e.status === 401 ? onSair() : setErro(e.message))

  useEffect(() => {
    definirToken(token)
    api.listar('usuarios/me')
      .then((u) => setF((atual) => ({ ...atual, nome: u.nome, email: u.email, telefone: u.telefone ?? '', cidade: u.cidade ?? '' })))
      .catch(falhou)
  }, [token])

  async function salvar(e) {
    e.preventDefault()
    setErro('')
    setOk('')
    definirToken(token)
    try {
      const u = await api.atualizar('usuarios', 'me', f)
      onAtualizado(u)
      setF({ ...f, senha: '' })
      setOk('Cadastro atualizado.')
    } catch (err) {
      falhou(err)
    }
  }

  async function excluir() {
    if (!window.confirm('Excluir sua conta? Esta ação não pode ser desfeita.')) return
    definirToken(token)
    try {
      await api.excluir('usuarios', 'me')
      onSair()
    } catch (err) {
      falhou(err)
    }
  }

  return (
    <section className="acesso-empresa">
      <div className="calc-card">
        <h2>Minha conta</h2>
        <p className="sub-secao">Estes são os seus dados. Só você consegue ver e alterar o seu cadastro.</p>

        <form onSubmit={salvar}>
          <div className="grade-form">
            <div className="full">
              <label htmlFor="m-nome">Nome completo</label>
              <input id="m-nome" value={f.nome} onChange={set('nome')} required />
            </div>
            <div className="full">
              <label htmlFor="m-email">E-mail</label>
              <input id="m-email" type="email" value={f.email} onChange={set('email')} required />
            </div>
            <div>
              <label htmlFor="m-tel">Telefone</label>
              <input id="m-tel" value={f.telefone} onChange={set('telefone')} />
            </div>
            <div>
              <label htmlFor="m-cidade">Cidade</label>
              <input id="m-cidade" value={f.cidade} onChange={set('cidade')} />
            </div>
            <div className="full">
              <label htmlFor="m-senha">Nova senha (em branco mantém a atual)</label>
              <input id="m-senha" type="password" autoComplete="new-password" placeholder="Mínimo de 6 caracteres" value={f.senha} onChange={set('senha')} />
            </div>
          </div>

          {erro && <p className="erro" role="alert">{erro}</p>}
          {ok && <p className="ok-msg" role="status">{ok}</p>}
          <button className="btn" type="submit">Salvar alterações</button>
        </form>

        <p className="criar">
          <button type="button" className="link-btn perigo" onClick={excluir}>Excluir minha conta</button>
        </p>
      </div>
    </section>
  )
}
