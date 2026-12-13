package com.clt.api.model;

import com.fasterxml.jackson.annotation.JsonIgnore;
import jakarta.persistence.*;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import lombok.Getter;
import lombok.Setter;

import java.time.LocalDateTime;

@Entity
@Table(name = "empregadores")
@Getter
@Setter
public class Empregador {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @NotBlank(message = "Informe a razão social")
    @Column(name = "razao_social", nullable = false, length = 160)
    private String razaoSocial;

    @NotBlank(message = "Informe o CNPJ")
    @Column(nullable = false, unique = true, length = 18)
    private String cnpj;

    @NotBlank(message = "Informe o e-mail")
    @Email(message = "E-mail inválido")
    @Column(nullable = false, length = 160)
    private String email;

    @JsonIgnore // a senha nunca volta nas respostas
    @Column(length = 100)
    private String senha;

    @Column(length = 30)
    private String telefone;

    @Column(length = 80)
    private String cidade;

    @Column(name = "criado_em", updatable = false)
    private LocalDateTime criadoEm = LocalDateTime.now();
}
