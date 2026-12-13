import { useState } from 'react'
import PainelLateral from '../components/PainelLateral.jsx'
import { api } from '../api.js'

export default function Login({ onEntrar, onVoltar, onCriarConta, onEmpregador, onEsqueci }) {
  const [email, setEmail] = useState('')
  const [senha, setSenha] = useState('')
  const [mostrar, setMostrar] = useState(false)
  const [lembrar, setLembrar] = useState(false)
  const [erro, setErro] = useState('')
  const [carregando, setCarregando] = useState(false)

  async function enviar(e) {
    e.preventDefault()
    setErro('')
    setCarregando(true)
    try {
      onEntrar(await api.login(email, senha)) // { token, usuario }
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
          <button type="button" className="link-btn" onClick={onVoltar}>← Voltar às vagas</button>
          <span>Precisa de ajuda?</span>
          <a href="mailto:contato@clt.com">Fale conosco</a>
        </div>

        <form className="form-login" onSubmit={enviar} noValidate>
          <span className="selo">Bem-vindo de volta</span>
          <h1>Sua vaga de emprego se encontra aqui!</h1>
          <p className="sub">Acesse sua conta para continuar.</p>

          <label htmlFor="email">E-mail</label>
          <input id="email" type="email" placeholder="voce@exemplo.com" autoComplete="email"
                 value={email} onChange={(e) => setEmail(e.target.value)} required />

          <label htmlFor="senha">Senha</label>
          <div className="campo-senha">
            <input id="senha" type={mostrar ? 'text' : 'password'} placeholder="Digite sua senha"
                   autoComplete="current-password" value={senha} onChange={(e) => setSenha(e.target.value)} required />
            <button type="button" className="link-btn" onClick={() => setMostrar(!mostrar)}>
              {mostrar ? 'Ocultar' : 'Mostrar'}
            </button>
          </div>

          <div className="linha-opcoes">
            <label className="check">
              <input type="checkbox" checked={lembrar} onChange={(e) => setLembrar(e.target.checked)} />
              Lembrar de mim
            </label>
            <button type="button" className="link-btn" onClick={onEsqueci}>
              Esqueceu a senha?
            </button>
          </div>

          {erro && <p className="erro" role="alert">{erro}</p>}

          <button className="btn" type="submit" disabled={carregando}>
            {carregando ? 'Entrando…' : 'Entrar na minha conta'}
          </button>

          <p className="criar">
            Ainda não tem uma conta?{' '}
            <button type="button" className="link-btn" onClick={onCriarConta}>Criar conta</button>
          </p>

          <p className="empregador">É empregador e deseja postar suas vagas?</p>
          <button type="button" className="btn" onClick={onEmpregador}>Clique aqui!</button>

          <p className="protegidos">Seus dados protegidos. Sua experiência em primeiro lugar.</p>
        </form>
      </main>
    </div>
  )
}
