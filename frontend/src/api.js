const BASE = import.meta.env.VITE_API_URL || 'http://localhost:8080/api'

let token = null
export function definirToken(t) {
  token = t
}

async function request(path, options = {}) {
  let res
  try {
    res = await fetch(`${BASE}${path}`, {
      headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: `Bearer ${token}` } : {}) },
      ...options,
    })
  } catch {
    throw new Error('Não foi possível conectar ao servidor. Verifique se o back-end está rodando.')
  }
  if (res.status === 204) return null
  const data = await res.json().catch(() => ({}))
  if (!res.ok) {
    const erro = new Error(data.erro || 'Algo deu errado. Tente novamente.')
    erro.status = res.status
    throw erro
  }
  return data
}

export const api = {
  login: (email, senha) => request('/auth/login', { method: 'POST', body: JSON.stringify({ email, senha }) }),
  loginEmpregador: (email, senha) => request('/auth/empregador/login', { method: 'POST', body: JSON.stringify({ email, senha }) }),
  solicitarRedefinicao: (email, tipo) => request('/auth/esqueci-senha', { method: 'POST', body: JSON.stringify({ email, tipo }) }),
  redefinirSenha: (token, novaSenha) => request('/auth/redefinir-senha', { method: 'POST', body: JSON.stringify({ token, novaSenha }) }),
  listar: (recurso) => request(`/${recurso}`),
  criar: (recurso, dados) => request(`/${recurso}`, { method: 'POST', body: JSON.stringify(dados) }),
  atualizar: (recurso, id, dados) => request(`/${recurso}/${id}`, { method: 'PUT', body: JSON.stringify(dados) }),
  excluir: (recurso, id) => request(`/${recurso}/${id}`, { method: 'DELETE' }),
}
