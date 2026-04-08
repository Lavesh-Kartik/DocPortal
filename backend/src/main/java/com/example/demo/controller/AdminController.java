package com.example.demo.controller;

import com.example.demo.dto.response.DocumentResponse;
import com.example.demo.dto.response.MessageResponse;
import com.example.demo.model.Document;
import com.example.demo.model.RoleType;
import com.example.demo.model.User;
import com.example.demo.repository.DocumentRepository;
import com.example.demo.repository.UserRepository;
import com.example.demo.service.FileStorageService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@CrossOrigin(origins = "*", maxAge = 3600)
@RestController
@RequestMapping("/api/admin")
@PreAuthorize("hasRole('ADMIN')")
public class AdminController {

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private DocumentRepository documentRepository;

    @Autowired
    private FileStorageService fileStorageService;

    @GetMapping("/stats")
    public ResponseEntity<Map<String, Object>> getDashboardStats() {
        Map<String, Object> stats = new HashMap<>();
        stats.put("totalUsers", userRepository.count());
        stats.put("totalDocuments", documentRepository.count());

        long adminCount = userRepository.findAll().stream()
                .filter(u -> u.getRole() == RoleType.ADMIN).count();
        stats.put("totalAdmins", adminCount);
        stats.put("totalRegularUsers", userRepository.count() - adminCount);

        return ResponseEntity.ok(stats);
    }

    @GetMapping("/users")
    public ResponseEntity<List<Map<String, Object>>> getAllUsers() {
        List<Map<String, Object>> users = userRepository.findAll().stream()
                .map(user -> {
                    Map<String, Object> userMap = new HashMap<>();
                    userMap.put("id", user.getId());
                    userMap.put("name", user.getName());
                    userMap.put("email", user.getEmail());
                    userMap.put("role", user.getRole());
                    userMap.put("shareCode", user.getShareCode());
                    userMap.put("documentCount", documentRepository.countByUserId(user.getId()));
                    return userMap;
                })
                .collect(Collectors.toList());

        return ResponseEntity.ok(users);
    }

    @DeleteMapping("/users/{id}")
    public ResponseEntity<?> deleteUser(@PathVariable Long id) {
        try {
            User user = userRepository.findById(id)
                    .orElseThrow(() -> new RuntimeException("User not found"));

            // Delete user's documents and files first
            List<Document> userDocs = documentRepository.findByUserIdOrderByUploadedAtDesc(id);
            for (Document doc : userDocs) {
                try {
                    // Clear shares first to avoid FK constraint violation
                    doc.getSharedWith().clear();
                    documentRepository.save(doc);
                    fileStorageService.deleteFile(doc.getStoragePath());
                } catch (Exception ignored) {}
                documentRepository.delete(doc);
            }

            userRepository.delete(user);
            return ResponseEntity.ok(new MessageResponse("User deleted successfully"));
        } catch (Exception e) {
            return ResponseEntity.internalServerError()
                    .body(new MessageResponse("Error: " + e.getMessage()));
        }
    }

    @PutMapping("/users/{id}/role")
    public ResponseEntity<?> updateUserRole(@PathVariable Long id, @RequestBody Map<String, String> body) {
        try {
            User user = userRepository.findById(id)
                    .orElseThrow(() -> new RuntimeException("User not found"));

            String newRole = body.get("role");
            user.setRole(RoleType.valueOf(newRole));
            userRepository.save(user);

            return ResponseEntity.ok(new MessageResponse("User role updated successfully"));
        } catch (Exception e) {
            return ResponseEntity.internalServerError()
                    .body(new MessageResponse("Error: " + e.getMessage()));
        }
    }

    @GetMapping("/documents")
    public ResponseEntity<List<DocumentResponse>> getAllDocuments() {
        List<DocumentResponse> documents = documentRepository.findAllByOrderByUploadedAtDesc()
                .stream()
                .map(doc -> new DocumentResponse(
                        doc.getId(),
                        doc.getOriginalFileName(),
                        doc.getContentType(),
                        doc.getFileSize(),
                        doc.getUploadedAt(),
                        doc.getUser().getName(),
                        doc.getUser().getEmail()
                ))
                .collect(Collectors.toList());

        return ResponseEntity.ok(documents);
    }
}
