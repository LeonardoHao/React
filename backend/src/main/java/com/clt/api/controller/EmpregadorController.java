package com.clt.api.controller;

import com.clt.api.model.Empregador;
import com.clt.api.repository.EmpregadorRepository;
import com.clt.api.repository.VagaRepository;
import com.clt.api.security.TokenService;
import jakarta.validation.Valid;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

/**
 * Empregadores: o cadastro é público, mas ver, alterar ou excluir a conta
 * exige o token da própria empresa (rotas /me).
 */
@RestController
@RequestMapping("/api/empregadores")
@RequiredArgsConstructor
public class EmpregadorController {

    public record EmpregadorRequest(
            @NotBlank(message = "Informe a razão social") String razaoSocial,
            @NotBlank(message = "Informe o CNPJ") String cnpj,
            @NotBlank(message = "Informe o e-mail") @Email(message = "E-mail inválido") String email,
            String senha,
            String telefone,
            String cidade) {}

    private final EmpregadorRepository repo;
    private final VagaRepository vagas;
    private final PasswordEncoder encoder;
    private final TokenService tokens;

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public Empregador cadastrar(@Valid @RequestBody EmpregadorRequest r) {
        if (r.senha() == null || r.senha().isBlank()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Informe a senha");
        }
        validarSenha(r.senha());
        if (repo.existsByEmailIgnoreCase(r.email().trim())) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Já existe uma empresa com este e-mail");
        }
        if (repo.existsByCnpj(r.cnpj().trim())) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Este CNPJ já está cadastrado");
        }
        Empregador e = new Empregador();
        preencher(e, r);
        e.setSenha(encoder.encode(r.senha()));
        return repo.save(e);
    }

    @GetMapping("/me")
    public Empregador perfil(@RequestHeader(value = "Authorization", required = false) String auth) {
        return logado(auth);
    }

    @PutMapping("/me")
    public Empregador atualizar(@RequestHeader(value = "Authorization", required = false) String auth,
                                @Valid @RequestBody EmpregadorRequest r) {
        Empregador e = logado(auth);
        validarSenha(r.senha());
        if (repo.existsByEmailIgnoreCaseAndIdNot(r.email().trim(), e.getId())) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Já existe uma empresa com este e-mail");
        }
        if (repo.existsByCnpjAndIdNot(r.cnpj().trim(), e.getId())) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Este CNPJ já está cadastrado");
        }
        preencher(e, r);
        if (r.senha() != null && !r.senha().isBlank()) { // senha em branco = mantém a atual
            e.setSenha(encoder.encode(r.senha()));
        }
        return repo.save(e);
    }

    @DeleteMapping("/me")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    @Transactional
    public void excluir(@RequestHeader(value = "Authorization", required = false) String auth) {
        Empregador e = logado(auth);
        vagas.deleteByEmpregadorId(e.getId()); // remove as vagas da empresa junto
        repo.delete(e);
    }

    private Empregador logado(String auth) {
        Long id = tokens.exigirEmpregador(auth);
        return repo.findById(id).orElseThrow(
                () -> new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Sessão inválida ou expirada. Entre novamente."));
    }

    private void preencher(Empregador e, EmpregadorRequest r) {
        e.setRazaoSocial(r.razaoSocial().trim());
        e.setCnpj(r.cnpj().trim());
        e.setEmail(r.email().trim().toLowerCase());
        e.setTelefone(r.telefone());
        e.setCidade(r.cidade());
    }

    private void validarSenha(String senha) {
        if (senha != null && !senha.isBlank() && senha.length() < 6) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "A senha deve ter pelo menos 6 caracteres");
        }
    }
}
