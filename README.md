# CLT.COM

Plataforma de vagas com **Spring Boot + MySQL** (API) e **React + Vite** (interface inspirada na tela do Figma).

```
clt-com/
├── backend/    API REST (Spring Boot 3, Java 17, JPA, MySQL)
├── frontend/   Interface React (Vite)
└── database/   schema.sql (opcional)
```

## Pré-requisitos
- Java 17+ e Maven 3.9+
- Node 18+
- MySQL 8 rodando em `localhost:3306`

## 1. Banco de dados
O banco `clt_com` e as tabelas são criados automaticamente na primeira execução.
Se preferir criar na mão, rode `database/schema.sql`.

## 2. Back-end (porta 8080)
```bash
cd backend
# informe seu usuário/senha do MySQL (ou edite application.properties)
export DB_USER=root
export DB_PASSWORD=sua_senha
mvn spring-boot:run
```

## 3. Front-end (porta 5173)
```bash
cd frontend
npm install
npm run dev
```
Abra http://localhost:5173. Se a API estiver em outro endereço, copie `.env.example` para `.env` e ajuste `VITE_API_URL`.

## Endpoints

| Recurso        | Rotas                                                                 |
|----------------|-----------------------------------------------------------------------|
| Usuários       | `POST /api/usuarios` (cadastro público) · `GET/PUT/DELETE /api/usuarios/me` (token do próprio candidato) |
| Empregadores   | `POST /api/empregadores` (cadastro público) · `GET/PUT/DELETE /api/empregadores/me` (token da empresa) |
| Vagas          | Públicas: `GET /api/vagas` (`?busca=`) · `GET /api/vagas/{id}`. Só empregador logado: `GET /api/vagas/minhas` · `POST /api/vagas` · `PUT/DELETE /api/vagas/{id}` (apenas a empresa dona da vaga) |
| Senha esquecida | `POST /api/auth/esqueci-senha` `{ "email", "tipo": "usuario" ou "empresa" }` · `POST /api/auth/redefinir-senha` `{ "token", "novaSenha" }` |
| Login          | `POST /api/auth/login` (candidato, devolve `token` e `usuario`) · `POST /api/auth/empregador/login` (devolve `token` e `empregador`) — corpo `{ "email", "senha" }` |

Rotas protegidas exigem o cabeçalho `Authorization: Bearer <token>`. A empresa dona da vaga vem do token, nunca do corpo da requisição.

Exemplo de vaga:
```json
{ "titulo": "Desenvolvedor Java", "descricao": "Atuar com Spring Boot.", "salario": 6500,
  "cidade": "Rio de Janeiro", "modalidade": "HIBRIDO", "ativa": true }
```

## Telas
- **Vagas:** quadro para o candidato, com filtros (contrato, faixa salarial, jornada, modalidade, cidade), busca, favoritos e candidatura.
- **Área do empregador:** login/cadastro da empresa e CRUD das suas próprias vagas.
- **Minha conta:** o candidato logado vê e edita só o próprio cadastro (a aba não aparece para visitantes).
- **Calculadoras:** rescisão, 13º salário e férias (tabelas INSS e IRRF de 2026, em `frontend/src/utils/calculos.js`).

## Esqueci a senha (redefinição por e-mail)
O candidato e a empresa clicam em "Esqueceu a senha?", informam o e-mail e recebem um link como
`http://localhost:5173/?redefinir=TOKEN&tipo=usuario`. O link vale por **1 hora**, só funciona **uma vez** e
um novo pedido invalida o anterior. O banco guarda apenas o hash do token.

**Modo desenvolvimento (padrão):** o e-mail não é enviado; o link aparece no console do back-end
(procure por `[MODO DESENVOLVIMENTO]`). Copie e cole no navegador.

**Para enviar e-mails de verdade**, defina as variáveis antes de rodar o back-end:
```bash
export MAIL_ENVIAR=true
export MAIL_HOST=smtp.seuprovedor.com   MAIL_PORT=587
export MAIL_USER=usuario                MAIL_PASSWORD=senha
export MAIL_REMETENTE=nao-responda@seudominio.com.br
export FRONTEND_URL=https://seu-site.com.br   # endereço do front que vai no link
```

## Observações
- Favoritos e candidaturas ficam salvos no navegador (localStorage). Para persistir no banco, falta criar a entidade `Candidatura` no back-end.
- Senhas são salvas com BCrypt e nunca aparecem nas respostas da API.
- **Área do empregador:** cada empresa se cadastra (e-mail + senha) e só publica, edita e exclui as próprias vagas. A regra é aplicada no back-end (403 para vagas de outra empresa).
- O token de sessão (HMAC-SHA256, 8 h) é assinado com `JWT_SECRET`. **Defina essa variável em produção** (32+ caracteres).
- Empregadores criados antes desta versão não têm senha. Cadastre-os de novo pela tela ou grave um hash BCrypt na coluna `senha`.
- Excluir uma empresa também exclui as vagas dela.
- Não existe listagem de usuários: cada candidato acessa apenas o próprio cadastro (`/api/usuarios/me`). Tokens de candidato e de empresa não são intercambiáveis.
- A resposta de "esqueci a senha" é sempre a mesma, exista ou não o e-mail, para não revelar quem tem conta. Há limite de 1 pedido por minuto por conta.
- Trocar a senha não derruba sessões já abertas: elas expiram sozinhas em até 8 horas.
- Quem se cadastrou nesta versão ou anterior continua com a senha atual, mas precisa entrar de novo (os tokens mudaram de formato).
