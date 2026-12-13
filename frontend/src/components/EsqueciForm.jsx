import { useState } from 'react'
import { api } from '../api.js'

/** Pede o e-mail da conta e dispara o envio do link de redefinição. tipo: 'usuario' | 'empresa' */
export default function EsqueciForm({ tipo, onVoltar }) {
  const [email, setEmail] = useState('')
  const [mensagem, setMensagem] = useState('')
  const [erro, setErro] = useState('')
  const [carregando, setCarregando] = useState(false)

  async function enviar(e) {
    e.preventDefault()
    setErro('')
    setCarregando(true)
    try {
      const resp = await api.solicitarRedefinicao(email, tipo)
      setMensagem(resp.mensagem)
    } catch (err) {
      setErro(err.message)
    } finally {
      setCarregando(false)
    }
  }

  return (
    <div className="esqueci">
      <h2>Esqueceu a senha?</h2>

      {mensagem ? (
        <>
          <p className="ok-msg" role="status">{mensagem}</p>
          <p className="sub-secao">Confira também a caixa de spam. Se não chegar em alguns minutos, você pode pedir outro link.</p>
          <button type="button" className="btn" onClick={onVoltar}>Voltar para o login</button>
        </>
      ) : (
        <form onSubmit={enviar}>
          <p className="sub-secao">Informe o e-mail da {tipo === 'empresa' ? 'empresa' : 'sua conta'} e enviaremos um link para criar uma nova senha.</p>
          <label htmlFor="esq-email">E-mail</label>
          <input id="esq-email" type="email" autoComplete="email" placeholder="voce@exemplo.com"
                 value={email} onChange={(e) => setEmail(e.target.value)} required />
          {erro && <p className="erro" role="alert">{erro}</p>}
          <button className="btn" type="submit" disabled={carregando}>
            {carregando ? 'Enviando…' : 'Enviar link de redefinição'}
          </button>
          <p className="criar">
            <button type="button" className="link-btn" onClick={onVoltar}>Voltar para o login</button>
          </p>
        </form>
      )}
    </div>
  )
}
