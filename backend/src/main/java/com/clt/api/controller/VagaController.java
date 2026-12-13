package com.clt.api.controller;

import com.clt.api.model.Empregador;
import com.clt.api.model.Vaga;
import com.clt.api.repository.EmpregadorRepository;
import com.clt.api.repository.VagaRepository;
import com.clt.api.security.TokenService;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import java.math.BigDecimal;
import java.util.List;

/**
 * Vagas. Qualquer pessoa pode CONSULTAR. Para publicar, editar ou excluir é preciso estar
 * logado como empregador, e só a empresa que publicou a vaga pode alterá-la.
 */
@RestController
@RequestMapping("/api/vagas")
@RequiredArgsConstructor
public class VagaController {

    public record VagaRequest(
            @NotBlank(message = "Informe o título da vaga") String titulo,
            @NotBlank(message = "Informe a descrição") String descricao,
            BigDecimal salario,
            String cidade,
            String modalidade,
            String tipoContrato,
            String jornada,
            Boolean ativa) {}

    private final VagaRepository repo;
    private final EmpregadorRepository empregadores;
    private final TokenService tokens;

    /* ---------- Consulta pública ---------- */

    @GetMapping
    public List<Vaga> listar(@RequestParam(required = false) String busca) {
        if (busca != null && !busca.isBlank()) {
            return repo.findByTituloContainingIgnoreCaseOrderByCriadoEmDesc(busca.trim());
        }
        return repo.findAllByOrderByCriadoEmDesc();
    }

    @GetMapping("/{id}")
    public Vaga buscar(@PathVariable Long id) {
        return repo.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Vaga não encontrada"));
    }

    /* ---------- Somente empregador logado ---------- */

    /** Vagas da empresa logada (inclui as encerradas). */
    @GetMapping("/minhas")
    public List<Vaga> minhas(@RequestHeader(value = "Authorization", required = false) String auth) {
        return repo.findByEmpregadorIdOrderByCriadoEmDesc(tokens.exigirEmpregador(auth));
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public Vaga criar(@RequestHeader(value = "Authorization", required = false) String auth,
                      @Valid @RequestBody VagaRequest r) {
        Long empregadorId = tokens.exigirEmpregador(auth);
        Empregador dono = empregadores.findById(empregadorId).orElseThrow(
                () -> new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Sessão inválida ou expirada. Entre novamente."));
        Vaga v = preencher(new Vaga(), r);
        v.setEmpregador(dono); // o dono vem do token, nunca do corpo da requisição
        return repo.save(v);
    }

    @PutMapping("/{id}")
    public Vaga atualizar(@RequestHeader(value = "Authorization", required = false) String auth,
                          @PathVariable Long id, @Valid @RequestBody VagaRequest r) {
        return repo.save(preencher(vagaDaEmpresa(id, auth), r));
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void excluir(@RequestHeader(value = "Authorization", required = false) String auth, @PathVariable Long id) {
        repo.delete(vagaDaEmpresa(id, auth));
    }

    /** Garante que a vaga existe e pertence à empresa autenticada. */
    private Vaga vagaDaEmpresa(Long vagaId, String auth) {
        Long empregadorId = tokens.exigirEmpregador(auth);
        Vaga v = buscar(vagaId);
        if (!v.getEmpregador().getId().equals(empregadorId)) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN,
                    "Somente a empresa que publicou esta vaga pode alterá-la.");
        }
        return v;
    }

    private Vaga preencher(Vaga v, VagaRequest r) {
        v.setTitulo(r.titulo());
        v.setDescricao(r.descricao());
        v.setSalario(r.salario());
        v.setCidade(r.cidade());
        v.setModalidade(r.modalidade() == null || r.modalidade().isBlank() ? "PRESENCIAL" : r.modalidade());
        v.setTipoContrato(r.tipoContrato() == null || r.tipoContrato().isBlank() ? "CLT" : r.tipoContrato());
        v.setJornada(r.jornada() == null || r.jornada().isBlank() ? "INTEGRAL" : r.jornada());
        v.setAtiva(r.ativa() == null || r.ativa());
        return v;
    }
}
