package com.clt.api.security;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Component;
import org.springframework.web.server.ResponseStatusException;

import javax.crypto.Mac;
import javax.crypto.spec.SecretKeySpec;
import java.nio.charset.StandardCharsets;
import java.security.GeneralSecurityException;
import java.security.MessageDigest;
import java.time.Instant;
import java.util.Base64;

/**
 * Token de sessão: "corpo.assinatura", onde o corpo é "tipo:id:expiracao" e a assinatura é
 * HMAC-SHA256. O tipo separa candidato ("U") de empregador ("E"): um token de um tipo
 * nunca vale para rotas do outro. Não depende de bibliotecas externas.
 */
@Component
public class TokenService {

    private static final String USUARIO = "U";
    private static final String EMPREGADOR = "E";

    private final byte[] segredo;
    private final long horas;

    public TokenService(@Value("${app.jwt.secret}") String segredo, @Value("${app.jwt.horas:8}") long horas) {
        this.segredo = segredo.getBytes(StandardCharsets.UTF_8);
        this.horas = horas;
    }

    public String gerarUsuario(Long id) { return gerar(USUARIO, id); }
    public String gerarEmpregador(Long id) { return gerar(EMPREGADOR, id); }

    /** Lê "Authorization: Bearer ..." e devolve o id do candidato, ou lança 401. */
    public Long exigirUsuario(String cabecalho) { return exigir(cabecalho, USUARIO); }

    /** Lê "Authorization: Bearer ..." e devolve o id do empregador, ou lança 401. */
    public Long exigirEmpregador(String cabecalho) { return exigir(cabecalho, EMPREGADOR); }

    private String gerar(String tipo, Long id) {
        long expira = Instant.now().plusSeconds(horas * 3600).getEpochSecond();
        String corpo = b64((tipo + ":" + id + ":" + expira).getBytes(StandardCharsets.UTF_8));
        return corpo + "." + assinar(corpo);
    }

    private Long exigir(String cabecalho, String tipoEsperado) {
        if (cabecalho == null || !cabecalho.startsWith("Bearer ")) throw naoAutenticado();
        String[] partes = cabecalho.substring(7).trim().split("\\.");
        if (partes.length != 2) throw naoAutenticado();

        byte[] esperado = assinar(partes[0]).getBytes(StandardCharsets.UTF_8);
        if (!MessageDigest.isEqual(esperado, partes[1].getBytes(StandardCharsets.UTF_8))) throw naoAutenticado();

        try {
            String[] dados = new String(Base64.getUrlDecoder().decode(partes[0]), StandardCharsets.UTF_8).split(":");
            if (!dados[0].equals(tipoEsperado)) throw naoAutenticado();
            if (Long.parseLong(dados[2]) < Instant.now().getEpochSecond()) throw naoAutenticado();
            return Long.parseLong(dados[1]);
        } catch (IllegalArgumentException | ArrayIndexOutOfBoundsException e) {
            throw naoAutenticado();
        }
    }

    private String assinar(String corpo) {
        try {
            Mac mac = Mac.getInstance("HmacSHA256");
            mac.init(new SecretKeySpec(segredo, "HmacSHA256"));
            return b64(mac.doFinal(corpo.getBytes(StandardCharsets.UTF_8)));
        } catch (GeneralSecurityException e) {
            throw new IllegalStateException(e);
        }
    }

    private static String b64(byte[] bytes) {
        return Base64.getUrlEncoder().withoutPadding().encodeToString(bytes);
    }

    private static ResponseStatusException naoAutenticado() {
        return new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Sessão inválida ou expirada. Entre novamente.");
    }
}
