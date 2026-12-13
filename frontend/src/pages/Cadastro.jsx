import { useState } from 'react'
import PainelLateral from '../components/PainelLateral.jsx'
import { api } from '../api.js'

export default function Cadastro({ onVoltar, onCadastrado }) {
  const [f, setF] = useState({ nome: '', email: '', senha: '', telefone: '', cidade: '' })
  const [erro, setErro] = useState('')
  const [carregando, setCarregando] = useState(false)
  const set = (campo) => (e) => setF({ ...f, [campo]: e.target.value })

  async function enviar(e) {
    e.preventDefault()
    setErro('')
    setCarregando(true)
    try {
      await api.criar('usuarios', f)
      alert('Conta criada! Agora é só entrar.')
      onCadastrado()
    } catch (err) {
      setErro(err.message)
    } finally {
      setCarregando(false)
    }
  }

  return (
    <div className="split">
      <PainelLateral />
      <main className="direita">
        <div className="ajuda">
          <span>Já tem conta?</span>
          <button type="button" className="link-btn" onClick={onVoltar}>Entrar</button>
        </div>

        <form className="form-login" onSubmit={enviar}>
          <span className="selo">Crie sua conta</span>
          <h1>Comece a encontrar sua próxima vaga.</h1>
          <p className="sub">Leva menos de um minuto.</p>

          <label htmlFor="nome">Nome completo</label>
          <input id="nome" value={f.nome} onChange={set('nome')} required />

          <label htmlFor="c-email">E-mail</label>
          <input id="c-email" type="email" placeholder="voce@exemplo.com" value={f.email} onChange={set('email')} required />

          <label htmlFor="c-senha">Senha</label>
          <input id="c-senha" type="password" placeholder="Mínimo de 6 caracteres" value={f.senha} onChange={set('senha')} required />

          <div className="duas-colunas">
            <div>
              <label htmlFor="tel">Telefone</label>
              <input id="tel" value={f.telefone} onChange={set('telefone')} />
            </div>
            <div>
              <label htmlFor="cid">Cidade</label>
              <input id="cid" value={f.cidade} onChange={set('cidade')} />
            </div>
          </div>

          {erro && <p className="erro" role="alert">{erro}</p>}
          <button className="btn" type="submit" disabled={carregando}>
            {carregando ? 'Criando…' : 'Criar conta'}
          </button>
        </form>
      </main>
    </div>
  )
}
