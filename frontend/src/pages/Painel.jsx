import { useState } from 'react'
import Calculadoras from './Calculadoras.jsx'
import QuadroVagas from './QuadroVagas.jsx'
import AreaEmpregador from './AreaEmpregador.jsx'
import MinhaConta from './MinhaConta.jsx'

const ABAS = [
  { id: 'vagas', rotulo: 'Vagas' },
  { id: 'empregador', rotulo: 'Área do empregador' },
  { id: 'conta', rotulo: 'Minha conta' },
  { id: 'calculadoras', rotulo: 'Calculadoras' },
]

export default function Painel({ usuario, token, abaInicial, onSair, onLogin, onUsuarioAtualizado }) {
  const [aba, setAba] = useState(abaInicial)
  // "Minha conta" só existe para candidato logado
  const abas = ABAS.filter((a) => a.id !== 'conta' || usuario)

  return (
    <div className="painel">
      <header className="topo">
        <div className="logo logo-escuro">CLT<span>.</span>COM</div>
        <nav aria-label="Seções">
          {abas.map((a) => (
            <button key={a.id} className={aba === a.id ? 'aba ativa' : 'aba'} onClick={() => setAba(a.id)}>
              {a.rotulo}
            </button>
          ))}
        </nav>
        <div className="topo-usuario">
          <span>{usuario ? `Olá, ${usuario.nome.split(' ')[0]}` : 'Visitante'}</span>
          <button className="link-btn" onClick={usuario ? onSair : onLogin}>{usuario ? 'Sair' : 'Entrar'}</button>
        </div>
      </header>

      <main className={aba === 'vagas' ? 'conteudo largo' : 'conteudo'}>
        {aba === 'vagas' && <QuadroVagas usuario={usuario} onCalculadoras={() => setAba('calculadoras')} />}
        {aba === 'empregador' && <AreaEmpregador />}
        {aba === 'conta' && usuario && (
          <MinhaConta usuario={usuario} token={token} onAtualizado={onUsuarioAtualizado} onSair={onSair} />
        )}
        {aba === 'calculadoras' && <Calculadoras />}
      </main>
    </div>
  )
}
