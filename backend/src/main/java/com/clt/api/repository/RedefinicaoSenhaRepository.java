package com.clt.api.repository;

import com.clt.api.model.RedefinicaoSenha;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface RedefinicaoSenhaRepository extends JpaRepository<RedefinicaoSenha, Long> {
    Optional<RedefinicaoSenha> findByTokenHash(String tokenHash);
    Optional<RedefinicaoSenha> findFirstByTipoAndContaIdOrderByCriadoEmDesc(String tipo, Long contaId);
    void deleteByTipoAndContaId(String tipo, Long contaId);
}
