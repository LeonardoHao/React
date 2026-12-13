package com.clt.api.service;

import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.ObjectProvider;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Service;

@Service
@Slf4j
public class EmailService {

    private final ObjectProvider<JavaMailSender> remetenteMail;
    private final boolean enviar;
    private final String remetente;

    public EmailService(ObjectProvider<JavaMailSender> remetenteMail,
                        @Value("${app.mail.enviar:false}") boolean enviar,
                        @Value("${app.mail.remetente}") String remetente) {
        this.remetenteMail = remetenteMail;
        this.enviar = enviar;
        this.remetente = remetente;
    }

    /** Assíncrono: a resposta da API não demora nem revela se o e-mail existe. */
    @Async
    public void enviarRedefinicaoSenha(String para, String nome, String link) {
        if (!enviar) {
            log.warn("[MODO DESENVOLVIMENTO] E-mail NÃO enviado (MAIL_ENVIAR=false). Link de redefinição para {}: {}", para, link);
            return;
        }
        try {
            SimpleMailMessage msg = new SimpleMailMessage();
            msg.setFrom(remetente);
            msg.setTo(para);
            msg.setSubject("CLT.COM | Redefinição de senha");
            msg.setText("Olá, " + nome + "!\n\n"
                    + "Recebemos um pedido para redefinir a senha da sua conta no CLT.COM.\n"
                    + "Clique no link abaixo para escolher uma nova senha (ele vale por 1 hora e só pode ser usado uma vez):\n\n"
                    + link + "\n\n"
                    + "Se você não fez esse pedido, ignore este e-mail. Sua senha continua a mesma.\n\n"
                    + "Equipe CLT.COM");
            remetenteMail.getObject().send(msg);
        } catch (Exception e) {
            log.error("Falha ao enviar e-mail de redefinição de senha para {}", para, e);
        }
    }
}
