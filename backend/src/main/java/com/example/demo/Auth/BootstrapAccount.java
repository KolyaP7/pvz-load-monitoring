package com.example.demo.Auth;

import com.example.demo.Entities.Regions;
import com.example.demo.Entities.User;
import com.example.demo.Repositories.RegionsRepository;
import com.example.demo.Repositories.UserRepository;
import java.nio.charset.StandardCharsets;
import java.util.HashSet;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

@Component
public class BootstrapAccount implements ApplicationRunner {
    private final UserRepository users;
    private final RegionsRepository regions;
    private final String login;
    private final String password;

    public BootstrapAccount(UserRepository users, RegionsRepository regions,
                            @Value("${BOOTSTRAP_LOGIN:}") String login,
                            @Value("${BOOTSTRAP_PASSWORD:}") String password) {
        this.users = users;
        this.regions = regions;
        this.login = login;
        this.password = password;
    }

    @Override
    @Transactional
    public void run(ApplicationArguments arguments) {
        if (login.isEmpty() && password.isEmpty()) {
            return;
        }
        if (login.isBlank() || password.isBlank()
                || password.getBytes(StandardCharsets.UTF_8).length > 72) {
            throw new IllegalStateException("Set BOOTSTRAP_LOGIN and a non-blank BOOTSTRAP_PASSWORD of up to 72 bytes");
        }
        if (users.findByLogin(login).isEmpty()) {
            Regions region = regions.save(new Regions("Демо-регион"));
            users.save(new User(new HashSet<>(), region, login, new BCryptPasswordEncoder().encode(password),
                    "Оператор ПВЗ", "Демо", "Пользователь", "demo@example.invalid"));
        }
    }
}
