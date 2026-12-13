package com.clt.api.repository;

import com.clt.api.model.Vaga;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface VagaRepository extends JpaRepository<Vaga, Long> {
    List<Vaga> findByTituloContainingIgnoreCaseOrderByCriadoEmDesc(String titulo);
    List<Vaga> findAllByOrderByCriadoEmDesc();
    List<Vaga> findByEmpregadorIdOrderByCriadoEmDesc(Long empregadorId);
    void deleteByEmpregadorId(Long empregadorId);
}
