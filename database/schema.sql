-- Opcional: o Hibernate cria as tabelas sozinho (ddl-auto=update).
-- Use este script se preferir criar o banco manualmente.
CREATE DATABASE IF NOT EXISTS clt_com CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE clt_com;

CREATE TABLE IF NOT EXISTS usuarios (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  nome VARCHAR(120) NOT NULL,
  email VARCHAR(160) NOT NULL UNIQUE,
  senha VARCHAR(100) NOT NULL,
  telefone VARCHAR(30),
  cidade VARCHAR(80),
  criado_em DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS empregadores (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  razao_social VARCHAR(160) NOT NULL,
  cnpj VARCHAR(18) NOT NULL UNIQUE,
  email VARCHAR(160) NOT NULL,
  senha VARCHAR(100),
  telefone VARCHAR(30),
  cidade VARCHAR(80),
  criado_em DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS vagas (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  titulo VARCHAR(140) NOT NULL,
  descricao TEXT NOT NULL,
  salario DECIMAL(10,2),
  cidade VARCHAR(80),
  modalidade VARCHAR(20) NOT NULL DEFAULT 'PRESENCIAL',
  tipo_contrato VARCHAR(20) DEFAULT 'CLT',
  jornada VARCHAR(20) DEFAULT 'INTEGRAL',
  ativa BOOLEAN NOT NULL DEFAULT TRUE,
  empregador_id BIGINT NOT NULL,
  criado_em DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_vaga_empregador FOREIGN KEY (empregador_id) REFERENCES empregadores(id) ON DELETE CASCADE
);

-- Links de redefinição de senha (guarda só o hash SHA-256 do token)
CREATE TABLE IF NOT EXISTS redefinicoes_senha (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  tipo VARCHAR(10) NOT NULL,
  conta_id BIGINT NOT NULL,
  token_hash VARCHAR(64) NOT NULL UNIQUE,
  expira_em DATETIME NOT NULL,
  criado_em DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);
