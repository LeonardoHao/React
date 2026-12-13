package com.clt.api.model;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;

import java.time.LocalDateTime;

/** Pedido de redefinição de senha. Guarda só o hash do token, nunca o token em si. */
@Entity
@Table(name = "redefinicoes_senha")
@Getter
@Setter
public class RedefinicaoSenha {

    public static final String USUARIO = "USUARIO";
    public static final String EMPREGADOR = "EMPREGADOR";

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, length = 10)
    private String tipo;

    @Column(name = "conta_id", nullable = false)
    private Long contaId;

    @Column(name = "token_hash", nullable = false, unique = true, length = 64)
    private String tokenHash;

    @Column(name = "expira_em", nullable = false)
    private LocalDateTime expiraEm;

    @Column(name = "criado_em", nullable = false, updatable = false)
    private LocalDateTime criadoEm = LocalDateTime.now();
}
