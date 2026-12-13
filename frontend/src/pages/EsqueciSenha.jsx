import PainelLateral from '../components/PainelLateral.jsx'
import EsqueciForm from '../components/EsqueciForm.jsx'

export default function EsqueciSenha({ tipo, onVoltar }) {
  return (
    <div className="split">
      <PainelLateral />
      <main className="direita">
        <div className="ajuda">
          <span>Precisa de ajuda?</span>
          <a href="mailto:contato@clt.com">Fale conosco</a>
        </div>
        <div className="form-login">
          <span className="selo">Recuperar acesso</span>
          <EsqueciForm tipo={tipo} onVoltar={onVoltar} />
        </div>
      </main>
    </div>
  )
}
