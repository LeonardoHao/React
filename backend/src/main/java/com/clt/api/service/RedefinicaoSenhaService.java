package com.clt.api.service;

import com.clt.api.model.Empregador;
import com.clt.api.model.RedefinicaoSenha;
import com.clt.api.model.Usuario;
import com.clt.api.repository.EmpregadorRepository;
import com.clt.api.repository.RedefinicaoSenhaRepository;
import com.clt.api.repository.UsuarioRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;
import java.security.SecureRandom;
import java.time.LocalDateTime;
import java.util.Base64;
import java.util.HexFormat;
import java.util.Optional;

@Service
@RequiredArgsConstructor
public class RedefinicaoSenhaService {

    private static final long VALIDADE_MINUTOS = 60;
    private static final long INTERVALO_SEGUNDOS = 60; // um pedido por minuto por conta

    private final UsuarioRepository usuarios;
    private final EmpregadorRepository empregadores;
    private final RedefinicaoSenhaRepository repo;
    private final PasswordEncoder encoder;
    private final EmailService emails;

    @Value("${app.frontend.url}")
    private String frontendUrl;

    private final SecureRandom random = new SecureRandom();

    /**
     * Gera o link e envia por e-mail. Nunca informa se o e-mail existe:
     * se a conta não for encontrada, não faz nada (evita descobrir e-mails cadastrados).
     */
    @Transactional
    public void solicitar(String tipoInformado, String email) {
        boolean empresa = ehEmpresa(tipoInformado);
        String tipo = empresa ? RedefinicaoSenha.EMPREGADOR : RedefinicaoSenha.USUARIO;
        String limpo = email.trim();

        Long contaId;
        String nome;
        String destino;
        if (empresa) {
            Optional<Empregador> e = empregadores.findByEmailIgnoreCase(limpo);
            if (e.isEmpty()) return;
            contaId = e.get().getId(); nome = e.get().getRazaoSocial(); destino = e.get().getEmail();
        } else {
            Optional<Usuario> u = usuarios.findByEmailIgnoreCase(limpo);
            if (u.isEmpty()) return;
            contaId = u.get().getId(); nome = u.get().getNome(); destino = u.get().getEmail();
        }

        Optional<RedefinicaoSenha> ultima = repo.findFirstByTipoAndContaIdOrderByCriadoEmDesc(tipo, contaId);
        if (ultima.isPresent() && ultima.get().getCriadoEm().isAfter(LocalDateTime.now().minusSeconds(INTERVALO_SEGUNDOS))) {
            return; // pedido recente: ignora em silêncio
        }

        repo.deleteByTipoAndContaId(tipo, contaId); // invalida links anteriores
        byte[] bytes = new byte[32];
        random.nextBytes(bytes);
        String token = Base64.getUrlEncoder().withoutPadding().encodeToString(bytes);

        RedefinicaoSenha r = new RedefinicaoSenha();
        r.setTipo(tipo);
        r.setContaId(contaId);
        r.setTokenHash(hash(token));
        r.setExpiraEm(LocalDateTime.now().plusMinutes(VALIDADE_MINUTOS));
        repo.save(r);

        String link = frontendUrl + "/?redefinir=" + token + "&tipo=" + (empresa ? "empresa" : "usuario");
        emails.enviarRedefinicaoSenha(destino, nome, link);
    }

    @Transactional
    public void redefinir(String token, String novaSenha) {
        if (novaSenha == null || novaSenha.length() < 6) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "A senha deve ter pelo menos 6 caracteres");
        }
        RedefinicaoSenha r = repo.findByTokenHash(hash(token.trim()))
                .filter(x -> x.getExpiraEm().isAfter(LocalDateTime.now()))
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.BAD_REQUEST,
                        "Link inválido ou expirado. Solicite um novo."));

        String novoHash = encoder.encode(novaSenha);
        if (RedefinicaoSenha.EMPREGADOR.equals(r.getTipo())) {
            Empregador e = empregadores.findById(r.getContaId()).orElseThrow(this::linkInvalido);
            e.setSenha(novoHash);
            empregadores.save(e);
        } else {
            Usuario u = usuarios.findById(r.getContaId()).orElseThrow(this::linkInvalido);
            u.setSenha(novoHash);
            usuarios.save(u);
        }
        repo.deleteByTipoAndContaId(r.getTipo(), r.getContaId()); // o link só funciona uma vez
    }

    private boolean ehEmpresa(String tipo) {
        if ("empresa".equalsIgnoreCase(tipo)) return true;
        if ("usuario".equalsIgnoreCase(tipo)) return false;
        throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Tipo de conta inválido");
    }

    private ResponseStatusException linkInvalido() {
        return new ResponseStatusException(HttpStatus.BAD_REQUEST, "Link inválido ou expirado. Solicite um novo.");
    }

    private static String hash(String token) {
        try {
            byte[] h = MessageDigest.getInstance("SHA-256").digest(token.getBytes(StandardCharsets.UTF_8));
            return HexFormat.of().formatHex(h);
        } catch (NoSuchAlgorithmException e) {
            throw new IllegalStateException(e);
        }
    }
}
