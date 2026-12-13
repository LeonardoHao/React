import { useState } from 'react'
import Login from './pages/Login.jsx'
import Cadastro from './pages/Cadastro.jsx'
import Painel from './pages/Painel.jsx'
import EsqueciSenha from './pages/EsqueciSenha.jsx'
import RedefinirSenha from './pages/RedefinirSenha.jsx'

/** Lê o link do e-mail: ?redefinir=TOKEN&tipo=usuario|empresa */
function parametrosDoLink() {
  const p = new URLSearchParams(window.location.search)
  return { token: p.get('redefinir'), tipo: p.get('tipo') === 'empresa' ? 'empresa' : 'usuario' }
}

export default function App() {
  const [link] = useState(parametrosDoLink)
  const [tela, setTela] = useState(link.token ? 'redefinir' : 'painel') // painel (vagas) | login | cadastro | esqueci | redefinir
  const [tipoEsqueci, setTipoEsqueci] = useState(link.tipo)
  const [usuario, setUsuario] = useState(null)
  const [token, setToken] = useState(null)
  const [abaInicial, setAbaInicial] = useState('vagas')

  const entrar = (resp) => {
    setUsuario(resp.usuario)
    setToken(resp.token)
    setAbaInicial('vagas')
    setTela('painel')
  }

  const sair = () => {
    setUsuario(null)
    setToken(null)
    setAbaInicial('vagas')
    setTela('painel')
  }

  const voltarParaVagas = () => {
    setAbaInicial('vagas')
    setTela('painel')
  }

  const irParaAreaEmpregador = () => {
    setUsuario(null)
    setToken(null)
    setAbaInicial('empregador')
    setTela('painel')
  }

  if (tela === 'cadastro') {
    return <Cadastro onVoltar={() => setTela('login')} onCadastrado={() => setTela('login')} />
  }

  if (tela === 'esqueci') {
    return <EsqueciSenha tipo={tipoEsqueci} onVoltar={() => setTela('login')} />
  }

  if (tela === 'redefinir') {
    const limparLink = () => { try { window.history.replaceState({}, '', window.location.pathname) } catch { /* sem histórico */ } }
    return (
      <RedefinirSenha
        token={link.token}
        tipo={link.tipo}
        onConcluido={() => { limparLink(); if (link.tipo === 'empresa') irParaAreaEmpregador(); else setTela('login') }}
        onSolicitarNovo={() => { limparLink(); setTipoEsqueci(link.tipo); setTela('esqueci') }}
      />
    )
  }

  if (tela === 'painel') {
    return <Painel usuario={usuario} token={token} abaInicial={abaInicial} onSair={sair} onLogin={() => setTela('login')} onUsuarioAtualizado={setUsuario} />
  }

  return (
    <Login
      onEntrar={entrar}
      onVoltar={voltarParaVagas}
      onCriarConta={() => setTela('cadastro')}
      onEmpregador={irParaAreaEmpregador}
      onEsqueci={() => { setTipoEsqueci('usuario'); setTela('esqueci') }}
    />
  )
}
