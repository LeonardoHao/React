import { useState } from 'react'
import CrudPage from '../components/CrudPage.jsx'
import EsqueciForm from '../components/EsqueciForm.jsx'
import { api, definirToken } from '../api.js'
import { MODALIDADES, CONTRATOS, JORNADAS, rotulo, dinheiro } from '../utils/vagas.js'

const CHAVE = 'clt:empregador'
const lerSessao = () => { try { const v = sessionStorage.getItem(CHAVE); return v ? JSON.parse(v) : null } catch { return null } }
const gravarSessao = (s) => { try { if (s) sessionStorage.setItem(CHAVE, JSON.stringify(s)); else sessionStorage.removeItem(CHAVE) } catch { /* sem armazenamento */ } }

/* ---------- Entrar ou cadastrar a empresa ---------- */
function AcessoEmpresa({ onEntrar }) {
  const [modo, setModo] = useState('entrar')
  const [f, setF] = useState({ razaoSocial: '', cnpj: '', email: '', senha: '', telefone: '', cidade: '' })
  const [erro, setErro] = useState('')
  const [carregando, setCarregando] = useState(false)
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value })
  const cadastro = modo === 'cadastrar'

  async function enviar(e) {
    e.preventDefault()
    setErro('')
    setCarregando(true)
    try {
      if (cadastro) await api.criar('empregadores', f)
      onEntrar(await api.loginEmpregador(f.email, f.senha))
    } catch (err) {
      setErro(err.message)
    } finally {
      setCarregando(false)
    }
  }

  if (modo === 'esqueci') {
    return (
      <section className="acesso-empresa">
        <div className="calc-card">
          <EsqueciForm tipo="empresa" onVoltar={() => setModo('entrar')} />
        </div>
      </section>
    )
  }

  return (
    <section className="acesso-empresa">
      <div className="calc-card">
        <h2>{cadastro ? 'Cadastre sua empresa' : 'Área do empregador'}</h2>
        <p className="sub-secao">
          {cadastro
            ? 'Depois do cadastro você já entra e pode publicar vagas.'
            : 'Entre para publicar e gerenciar as vagas da sua empresa. Cada empresa só edita as próprias vagas.'}
        </p>

        <form onSubmit={enviar}>
          <div className="grade-form">
            {cadastro && (
              <>
                <div className="full">
                  <label htmlFor="e-razao">Razão social</label>
                  <input id="e-razao" value={f.razaoSocial} onChange={set('razaoSocial')} required />
                </div>
                <div>
                  <label htmlFor="e-cnpj">CNPJ</label>
                  <input id="e-cnpj" placeholder="00.000.000/0000-00" value={f.cnpj} onChange={set('cnpj')} required />
                </div>
                <div>
                  <label htmlFor="e-tel">Telefone</label>
                  <input id="e-tel" value={f.telefone} onChange={set('telefone')} />
                </div>
                <div className="full">
                  <label htmlFor="e-cidade">Cidade</label>
                  <input id="e-cidade" value={f.cidade} onChange={set('cidade')} />
                </div>
              </>
            )}
            <div className="full">
              <label htmlFor="e-email">E-mail da empresa</label>
              <input id="e-email" type="email" autoComplete="email" value={f.email} onChange={set('email')} required />
            </div>
            <div className="full">
              <label htmlFor="e-senha">Senha</label>
              <input id="e-senha" type="password" autoComplete={cadastro ? 'new-password' : 'current-password'}
                     placeholder={cadastro ? 'Mínimo de 6 caracteres' : ''} value={f.senha} onChange={set('senha')} required />
              {!cadastro && (
                <button type="button" className="link-btn esqueci-link" onClick={() => { setErro(''); setModo('esqueci') }}>
                  Esqueceu a senha?
                </button>
              )}
            </div>
          </div>

          {erro && <p className="erro" role="alert">{erro}</p>}
          <button className="btn" type="submit" disabled={carregando}>
            {carregando ? 'Aguarde…' : cadastro ? 'Cadastrar e entrar' : 'Entrar'}
          </button>
        </form>

        <p className="criar">
          {cadastro ? 'Já tem cadastro?' : 'Sua empresa ainda não tem cadastro?'}{' '}
          <button type="button" className="link-btn" onClick={() => { setErro(''); setModo(cadastro ? 'entrar' : 'cadastrar') }}>
            {cadastro ? 'Entrar' : 'Cadastrar empresa'}
          </button>
        </p>
      </div>
    </section>
  )
}

/* ---------- Dados da empresa ---------- */
function PerfilModal({ empresa, onSalvo, onExcluida, onFechar, onSessaoExpirada }) {
  const [f, setF] = useState({ razaoSocial: empresa.razaoSocial, cnpj: empresa.cnpj, email: empresa.email, telefone: empresa.telefone ?? '', cidade: empresa.cidade ?? '', senha: '' })
  const [erro, setErro] = useState('')
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value })

  const falhou = (err) => (err.status === 401 ? onSessaoExpirada() : setErro(err.message))

  async function salvar(e) {
    e.preventDefault()
    setErro('')
    try { onSalvo(await api.atualizar('empregadores', 'me', f)) } catch (err) { falhou(err) }
  }

  async function excluir() {
    if (!window.confirm('Excluir a empresa e TODAS as suas vagas? Esta ação não pode ser desfeita.')) return
    try { await api.excluir('empregadores', 'me'); onExcluida() } catch (err) { falhou(err) }
  }

  return (
    <div className="overlay" onClick={onFechar}>
      <form className="modal" onClick={(e) => e.stopPropagation()} onSubmit={salvar}>
        <h3>Dados da empresa</h3>
        <div className="grade-form">
          <div className="full"><label htmlFor="p-razao">Razão social</label><input id="p-razao" value={f.razaoSocial} onChange={set('razaoSocial')} required /></div>
          <div><label htmlFor="p-cnpj">CNPJ</label><input id="p-cnpj" value={f.cnpj} onChange={set('cnpj')} required /></div>
          <div><label htmlFor="p-tel">Telefone</label><input id="p-tel" value={f.telefone} onChange={set('telefone')} /></div>
          <div><label htmlFor="p-email">E-mail</label><input id="p-email" type="email" value={f.email} onChange={set('email')} required /></div>
          <div><label htmlFor="p-cidade">Cidade</label><input id="p-cidade" value={f.cidade} onChange={set('cidade')} /></div>
          <div className="full"><label htmlFor="p-senha">Nova senha (em branco mantém a atual)</label><input id="p-senha" type="password" value={f.senha} onChange={set('senha')} /></div>
        </div>
        {erro && <p className="erro" role="alert">{erro}</p>}
        <div className="modal-acoes">
          <button type="button" className="link-btn perigo" onClick={excluir}>Excluir empresa</button>
          <span className="espaco" />
          <button type="button" className="btn-sec" onClick={onFechar}>Cancelar</button>
          <button type="submit" className="btn btn-auto">Salvar</button>
        </div>
      </form>
    </div>
  )
}

/* ---------- Área logada: só as vagas da própria empresa ---------- */
export default function AreaEmpregador() {
  const [sessao, setSessao] = useState(() => {
    const s = lerSessao()
    definirToken(s?.token ?? null)
    return s
  })
  const [perfilAberto, setPerfilAberto] = useState(false)

  function entrar(resp) {
    definirToken(resp.token)
    gravarSessao(resp)
    setSessao(resp)
  }

  function sair() {
    definirToken(null)
    gravarSessao(null)
    setSessao(null)
    setPerfilAberto(false)
  }

  if (!sessao) return <AcessoEmpresa onEntrar={entrar} />

  return (
    <section>
      <div className="empresa-faixa">
        <div>
          <p className="empresa-rotulo">Empresa logada</p>
          <strong>{sessao.empregador.razaoSocial}</strong>
          <small>{sessao.empregador.cnpj}</small>
        </div>
        <div className="empresa-acoes">
          <button className="btn-sec" onClick={() => setPerfilAberto(true)}>Dados da empresa</button>
          <button className="link-btn" onClick={sair}>Sair</button>
        </div>
      </div>

      <p className="sub-secao aviso-dono">Você vê e edita somente as vagas publicadas pela sua empresa.</p>

      <CrudPage
        recurso="vagas" recursoListagem="vagas/minhas" titulo="Minhas vagas" singular="vaga"
        onSessaoExpirada={sair}
        valoresIniciais={{ titulo: '', descricao: '', salario: '', cidade: '', modalidade: 'PRESENCIAL', tipoContrato: 'CLT', jornada: 'INTEGRAL', ativa: true }}
        paraFormulario={(v) => ({
          titulo: v.titulo, descricao: v.descricao, salario: v.salario ?? '', cidade: v.cidade ?? '',
          modalidade: v.modalidade, tipoContrato: v.tipoContrato || 'CLT', jornada: v.jornada || 'INTEGRAL', ativa: v.ativa,
        })}
        paraEnvio={(f) => ({ ...f, salario: f.salario === '' ? null : Number(f.salario) })}
        campos={[
          { name: 'titulo', label: 'Título da vaga', required: true, full: true },
          { name: 'descricao', label: 'Descrição', type: 'textarea', required: true, full: true },
          { name: 'salario', label: 'Salário (R$)', type: 'number' },
          { name: 'cidade', label: 'Cidade' },
          { name: 'tipoContrato', label: 'Tipo de contrato', type: 'select', options: CONTRATOS },
          { name: 'jornada', label: 'Jornada', type: 'select', options: JORNADAS },
          { name: 'modalidade', label: 'Modalidade', type: 'select', options: MODALIDADES },
          { name: 'ativa', label: 'Situação', type: 'checkbox', checkLabel: 'Vaga aberta' },
        ]}
        colunas={[
          { titulo: 'Vaga', valor: (v) => v.titulo },
          { titulo: 'Salário', valor: (v) => dinheiro(v.salario) },
          { titulo: 'Cidade', valor: (v) => v.cidade || '—' },
          { titulo: 'Contrato', valor: (v) => rotulo(CONTRATOS, v.tipoContrato, 'CLT') },
          { titulo: 'Modalidade', valor: (v) => rotulo(MODALIDADES, v.modalidade, v.modalidade) },
          { titulo: 'Situação', valor: (v) => <span className={v.ativa ? 'tag ok' : 'tag off'}>{v.ativa ? 'Aberta' : 'Encerrada'}</span> },
        ]}
      />

      {perfilAberto && (
        <PerfilModal
          empresa={sessao.empregador}
          onFechar={() => setPerfilAberto(false)}
          onSessaoExpirada={sair}
          onSalvo={(empregador) => { const nova = { ...sessao, empregador }; gravarSessao(nova); setSessao(nova); setPerfilAberto(false) }}
          onExcluida={sair}
        />
      )}
    </section>
  )
}
