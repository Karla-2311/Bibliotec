package com.Bibliotec.Bibliotec;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.scheduling.annotation.EnableScheduling;

@SpringBootApplication
@EnableScheduling
public class BibliotecApplication {

    public static void main(String[] args) {
        SpringApplication.run(BibliotecApplication.class, args);
    }
}
