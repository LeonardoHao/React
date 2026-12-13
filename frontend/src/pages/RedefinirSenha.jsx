import { useState } from 'react'
import PainelLateral from '../components/PainelLateral.jsx'
import { api } from '../api.js'

/** Tela aberta pelo link do e-mail (?redefinir=TOKEN&tipo=usuario|empresa). */
export default function RedefinirSenha({ token, tipo, onConcluido, onSolicitarNovo }) {
  const [senha, setSenha] = useState('')
  const [confirmar, setConfirmar] = useState('')
  const [mostrar, setMostrar] = useState(false)
  const [erro, setErro] = useState('')
  const [linkInvalido, setLinkInvalido] = useState(false)
  const [pronto, setPronto] = useState(false)
  const [carregando, setCarregando] = useState(false)

  async function enviar(e) {
    e.preventDefault()
    setErro('')
    if (senha.length < 6) return setErro('A senha deve ter pelo menos 6 caracteres.')
    if (senha !== confirmar) return setErro('As senhas não conferem.')
    setCarregando(true)
    try {
      await api.redefinirSenha(token, senha)
      setPronto(true)
    } catch (err) {
      setErro(err.message)
      if (/link/i.test(err.message)) setLinkInvalido(true)
    } finally {
      setCarregando(false)
    }
  }

  return (
    <div className="split">
      <PainelLateral />
      <main className="direita">
        <div className="form-login esqueci">
          <span className="selo">Nova senha</span>
          {pronto ? (
            <>
              <h2>Senha alterada!</h2>
              <p className="ok-msg" role="status">Tudo certo. Agora é só entrar com a nova senha.</p>
              <button className="btn" onClick={onConcluido}>{tipo === 'empresa' ? 'Entrar na área do empregador' : 'Ir para o login'}</button>
            </>
          ) : (
            <form onSubmit={enviar}>
              <h2>Crie uma nova senha</h2>
              <p className="sub-secao">Escolha uma senha com pelo menos 6 caracteres.</p>

              <label htmlFor="nova-senha">Nova senha</label>
              <div className="campo-senha">
                <input id="nova-senha" type={mostrar ? 'text' : 'password'} autoComplete="new-password"
                       value={senha} onChange={(e) => setSenha(e.target.value)} required />
                <button type="button" className="link-btn" onClick={() => setMostrar(!mostrar)}>{mostrar ? 'Ocultar' : 'Mostrar'}</button>
              </div>

              <label htmlFor="conf-senha">Confirme a nova senha</label>
              <input id="conf-senha" type={mostrar ? 'text' : 'password'} autoComplete="new-password"
                     value={confirmar} onChange={(e) => setConfirmar(e.target.value)} required />

              {erro && <p className="erro" role="alert">{erro}</p>}
              {linkInvalido ? (
                <button type="button" className="btn" onClick={onSolicitarNovo}>Solicitar novo link</button>
              ) : (
                <button className="btn" type="submit" disabled={carregando}>{carregando ? 'Salvando…' : 'Salvar nova senha'}</button>
              )}
            </form>
          )}
        </div>
      </main>
    </div>
  )
}
