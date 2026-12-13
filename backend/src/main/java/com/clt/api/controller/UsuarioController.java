package com.clt.api.controller;

import com.clt.api.model.Usuario;
import com.clt.api.repository.UsuarioRepository;
import com.clt.api.security.TokenService;
import jakarta.validation.Valid;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

/**
 * Candidatos. O cadastro é público, mas ver, alterar ou excluir um cadastro exige o token
 * do próprio candidato (rotas /me). Não existe listagem de usuários.
 */
@RestController
@RequestMapping("/api/usuarios")
@RequiredArgsConstructor
public class UsuarioController {

    public record UsuarioRequest(
            @NotBlank(message = "Informe o nome") String nome,
            @NotBlank(message = "Informe o e-mail") @Email(message = "E-mail inválido") String email,
            String senha,
            String telefone,
            String cidade) {}

    private final UsuarioRepository repo;
    private final PasswordEncoder encoder;
    private final TokenService tokens;

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public Usuario criar(@Valid @RequestBody UsuarioRequest r) {
        if (r.senha() == null || r.senha().isBlank()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Informe a senha");
        }
        validarSenha(r.senha());
        if (repo.existsByEmailIgnoreCase(r.email().trim())) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Este e-mail já está cadastrado");
        }
        Usuario u = new Usuario();
        preencher(u, r);
        u.setSenha(encoder.encode(r.senha()));
        return repo.save(u);
    }

    @GetMapping("/me")
    public Usuario perfil(@RequestHeader(value = "Authorization", required = false) String auth) {
        return logado(auth);
    }

    @PutMapping("/me")
    public Usuario atualizar(@RequestHeader(value = "Authorization", required = false) String auth,
                             @Valid @RequestBody UsuarioRequest r) {
        Usuario u = logado(auth);
        validarSenha(r.senha());
        if (repo.existsByEmailIgnoreCaseAndIdNot(r.email().trim(), u.getId())) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Este e-mail já está cadastrado");
        }
        preencher(u, r);
        if (r.senha() != null && !r.senha().isBlank()) { // senha em branco = mantém a atual
            u.setSenha(encoder.encode(r.senha()));
        }
        return repo.save(u);
    }

    @DeleteMapping("/me")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void excluir(@RequestHeader(value = "Authorization", required = false) String auth) {
        repo.delete(logado(auth));
    }

    private Usuario logado(String auth) {
        Long id = tokens.exigirUsuario(auth);
        return repo.findById(id).orElseThrow(
                () -> new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Sessão inválida ou expirada. Entre novamente."));
    }

    private void preencher(Usuario u, UsuarioRequest r) {
        u.setNome(r.nome().trim());
        u.setEmail(r.email().trim().toLowerCase());
        u.setTelefone(r.telefone());
        u.setCidade(r.cidade());
    }

    private void validarSenha(String senha) {
        if (senha != null && !senha.isBlank() && senha.length() < 6) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "A senha deve ter pelo menos 6 caracteres");
        }
    }
}
