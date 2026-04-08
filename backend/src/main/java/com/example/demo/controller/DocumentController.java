package com.example.demo.controller;

import com.example.demo.dto.response.DocumentResponse;
import com.example.demo.dto.response.MessageResponse;
import com.example.demo.model.Document;
import com.example.demo.model.User;
import com.example.demo.repository.DocumentRepository;
import com.example.demo.repository.UserRepository;
import com.example.demo.service.FileStorageService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@CrossOrigin(origins = "*", maxAge = 3600)
@RestController
@RequestMapping("/api/documents")
public class DocumentController {

    @Autowired
    private DocumentRepository documentRepository;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private FileStorageService fileStorageService;

    @PostMapping("/upload")
    public ResponseEntity<?> uploadFile(@RequestParam("file") MultipartFile file,
                                        Authentication authentication) {
        try {
            String email = authentication.getName();
            User user = userRepository.findByEmail(email)
                    .orElseThrow(() -> new RuntimeException("User not found"));

            String storagePath = fileStorageService.storeFile(file);

            Document document = new Document(
                    file.getOriginalFilename(),
                    file.getOriginalFilename(),
                    file.getContentType(),
                    file.getSize(),
                    storagePath,
                    user
            );

            documentRepository.save(document);

            return ResponseEntity.ok(new DocumentResponse(
                    document.getId(),
                    document.getOriginalFileName(),
                    document.getContentType(),
                    document.getFileSize(),
                    document.getUploadedAt(),
                    user.getName(),
                    user.getEmail()
            ));
        } catch (IOException e) {
            return ResponseEntity.internalServerError()
                    .body(new MessageResponse("Error: Could not upload file. " + e.getMessage()));
        }
    }

    @GetMapping
    public ResponseEntity<List<DocumentResponse>> getMyDocuments(Authentication authentication) {
        String email = authentication.getName();
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("User not found"));

        List<DocumentResponse> documents = documentRepository.findByOwnerOrSharedWith(user.getId())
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

    /**
     * Secure download: checks ownership/sharing/admin → returns a time-limited presigned S3 URL.
     * The URL expires after 15 minutes, so even if it leaks, it won't work for long.
     * The file is downloaded directly from S3 (no backend proxy), which is faster and more scalable.
     */
    @GetMapping("/download/{id}")
    public ResponseEntity<?> downloadFile(@PathVariable Long id, Authentication authentication) {
        try {
            String email = authentication.getName();
            User user = userRepository.findByEmail(email)
                    .orElseThrow(() -> new RuntimeException("User not found"));

            Document document = documentRepository.findById(id)
                    .orElseThrow(() -> new RuntimeException("Document not found"));

            // Access control: owner, shared user, or admin
            boolean isOwner = document.getUser().getId().equals(user.getId());
            boolean isShared = document.getSharedWith().stream().anyMatch(u -> u.getId().equals(user.getId()));
            boolean isAdmin = user.getRole().name().equals("ADMIN");

            if (!isOwner && !isShared && !isAdmin) {
                return ResponseEntity.status(403)
                        .body(new MessageResponse("Access denied. You do not have permission to download this file."));
            }

            // Generate a time-limited presigned URL for direct S3 download
            String presignedUrl = fileStorageService.generatePresignedDownloadUrl(
                    document.getStoragePath(),
                    document.getOriginalFileName()
            );

            Map<String, String> response = new HashMap<>();
            response.put("downloadUrl", presignedUrl);
            response.put("fileName", document.getOriginalFileName());

            return ResponseEntity.ok(response);
        } catch (Exception e) {
            return ResponseEntity.internalServerError()
                    .body(new MessageResponse("Error generating download link: " + e.getMessage()));
        }
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<?> deleteDocument(@PathVariable Long id, Authentication authentication) {
        try {
            String email = authentication.getName();
            User user = userRepository.findByEmail(email)
                    .orElseThrow(() -> new RuntimeException("User not found"));

            Document document = documentRepository.findById(id)
                    .orElseThrow(() -> new RuntimeException("Document not found"));

            // Users can only delete their own files, admins can delete any
            if (!document.getUser().getId().equals(user.getId())
                    && !user.getRole().name().equals("ADMIN")) {
                return ResponseEntity.status(403).body(new MessageResponse("Access denied"));
            }

            // Clear shares first to avoid FK constraint violation
            document.getSharedWith().clear();
            documentRepository.save(document);

            fileStorageService.deleteFile(document.getStoragePath());
            documentRepository.delete(document);

            return ResponseEntity.ok(new MessageResponse("Document deleted successfully"));
        } catch (Exception e) {
            return ResponseEntity.internalServerError()
                    .body(new MessageResponse("Error deleting document: " + e.getMessage()));
        }
    }

    @PostMapping("/{id}/share")
    public ResponseEntity<?> shareDocument(@PathVariable Long id, @RequestParam String shareCode, Authentication authentication) {
        try {
            String currentUserEmail = authentication.getName();
            User currentUser = userRepository.findByEmail(currentUserEmail)
                    .orElseThrow(() -> new RuntimeException("User not found"));
                    
            Document document = documentRepository.findById(id)
                    .orElseThrow(() -> new RuntimeException("Document not found"));

            if (!document.getUser().getId().equals(currentUser.getId()) && !currentUser.getRole().name().equals("ADMIN")) {
                return ResponseEntity.status(403).body(new MessageResponse("Access denied. Only the owner can share."));
            }

            if (currentUser.getShareCode().equals(shareCode)) {
                return ResponseEntity.badRequest().body(new MessageResponse("You cannot share a document with yourself."));
            }
            
            User targetUser = userRepository.findByShareCode(shareCode)
                    .orElseThrow(() -> new RuntimeException("No user found with share code: " + shareCode));
                    
            document.getSharedWith().add(targetUser);
            documentRepository.save(document);
            
            return ResponseEntity.ok(new MessageResponse("Document shared with " + targetUser.getName()));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(new MessageResponse(e.getMessage()));
        }
    }
}
