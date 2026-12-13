package com.clt.api;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.scheduling.annotation.EnableAsync;

@SpringBootApplication
@EnableAsync
public class CltApplication {
    public static void main(String[] args) {
        SpringApplication.run(CltApplication.class, args);
    }
}
