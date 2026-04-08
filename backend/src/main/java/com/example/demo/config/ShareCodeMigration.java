package com.example.demo.config;

import com.example.demo.model.User;
import com.example.demo.repository.UserRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;

import java.util.List;

/**
 * One-time migration: assigns a secure shareCode to any existing users
 * that were created before the shareCode field was added.
 */
@Component
public class ShareCodeMigration implements CommandLineRunner {

    private final UserRepository userRepository;

    public ShareCodeMigration(UserRepository userRepository) {
        this.userRepository = userRepository;
    }

    @Override
    public void run(String... args) {
        List<User> users = userRepository.findAll();
        for (User user : users) {
            if (user.getShareCode() == null || user.getShareCode().isBlank()) {
                user.setShareCode(User.generateShareCode());
                userRepository.save(user);
            }
        }
    }
}
