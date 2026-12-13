package com.clt.api.repository;

import com.clt.api.model.Empregador;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface EmpregadorRepository extends JpaRepository<Empregador, Long> {
    Optional<Empregador> findByEmailIgnoreCase(String email);
    boolean existsByEmailIgnoreCase(String email);
    boolean existsByCnpj(String cnpj);
    boolean existsByEmailIgnoreCaseAndIdNot(String email, Long id);
    boolean existsByCnpjAndIdNot(String cnpj, Long id);
}
