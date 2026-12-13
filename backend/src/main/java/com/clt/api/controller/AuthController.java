package com.clt.api.controller;

import com.clt.api.model.Empregador;
import com.clt.api.model.Usuario;
import com.clt.api.repository.EmpregadorRepository;
import com.clt.api.repository.UsuarioRepository;
import com.clt.api.security.TokenService;
import com.clt.api.service.RedefinicaoSenhaService;
import jakarta.validation.Valid;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

/** Login de candidatos e de empregadores (e-mail + senha com BCrypt). Devolve um token de sessão. */
@RestController
@RequestMapping("/api/auth")
@RequiredArgsConstructor
public class AuthController {

    public record LoginRequest(
            @NotBlank(message = "Informe o e-mail") String email,
            @NotBlank(message = "Informe a senha") String senha) {}

    public record EsqueciSenhaRequest(
            @NotBlank(message = "Informe o e-mail") @Email(message = "E-mail inválido") String email,
            @NotBlank(message = "Informe o tipo de conta") String tipo) {}

    public record RedefinirSenhaRequest(
            @NotBlank(message = "Link inválido") String token,
            @NotBlank(message = "Informe a nova senha") String novaSenha) {}

    public record MensagemResponse(String mensagem) {}

    public record LoginUsuarioResponse(String token, Usuario usuario) {}

    public record LoginEmpregadorResponse(String token, Empregador empregador) {}

    private final UsuarioRepository usuarios;
    private final EmpregadorRepository empregadores;
    private final PasswordEncoder encoder;
    private final TokenService tokens;
    private final RedefinicaoSenhaService redefinicoes;

    @PostMapping("/login")
    public LoginUsuarioResponse login(@Valid @RequestBody LoginRequest r) {
        Usuario u = usuarios.findByEmailIgnoreCase(r.email().trim())
                .filter(x -> encoder.matches(r.senha(), x.getSenha()))
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED, "E-mail ou senha incorretos"));
        return new LoginUsuarioResponse(tokens.gerarUsuario(u.getId()), u);
    }

    @PostMapping("/empregador/login")
    public LoginEmpregadorResponse loginEmpregador(@Valid @RequestBody LoginRequest r) {
        Empregador e = empregadores.findByEmailIgnoreCase(r.email().trim())
                .filter(x -> x.getSenha() != null && encoder.matches(r.senha(), x.getSenha()))
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED, "E-mail ou senha incorretos"));
        return new LoginEmpregadorResponse(tokens.gerarEmpregador(e.getId()), e);
    }

    /** Sempre responde igual, exista ou não o e-mail (não revela quem tem conta). */
    @PostMapping("/esqueci-senha")
    public MensagemResponse esqueciSenha(@Valid @RequestBody EsqueciSenhaRequest r) {
        redefinicoes.solicitar(r.tipo(), r.email());
        return new MensagemResponse("Se o e-mail estiver cadastrado, enviamos um link para redefinir a senha. Ele vale por 1 hora.");
    }

    @PostMapping("/redefinir-senha")
    public MensagemResponse redefinirSenha(@Valid @RequestBody RedefinirSenhaRequest r) {
        redefinicoes.redefinir(r.token(), r.novaSenha());
        return new MensagemResponse("Senha alterada com sucesso.");
    }
}
