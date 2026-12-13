package com.clt.api.model;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Entity
@Table(name = "vagas")
@Getter
@Setter
public class Vaga {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, length = 140)
    private String titulo;

    @Column(nullable = false, columnDefinition = "TEXT")
    private String descricao;

    @Column(precision = 10, scale = 2)
    private BigDecimal salario;

    @Column(length = 80)
    private String cidade;

    /** PRESENCIAL, REMOTO ou HIBRIDO */
    @Column(nullable = false, length = 20)
    private String modalidade = "PRESENCIAL";

    /** CLT, PJ, ESTAGIO, TEMPORARIO ou JOVEM_APRENDIZ */
    @Column(name = "tipo_contrato", length = 20)
    private String tipoContrato = "CLT";

    /** INTEGRAL, MEIO_PERIODO, ESCALA ou FLEXIVEL */
    @Column(length = 20)
    private String jornada = "INTEGRAL";

    @Column(nullable = false)
    private boolean ativa = true;

    @ManyToOne(fetch = FetchType.EAGER, optional = false)
    @JoinColumn(name = "empregador_id", nullable = false)
    private Empregador empregador;

    @Column(name = "criado_em", updatable = false)
    private LocalDateTime criadoEm = LocalDateTime.now();
}
