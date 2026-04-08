package com.example.demo.repository;

import com.example.demo.model.Document;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface DocumentRepository extends JpaRepository<Document, Long> {
    List<Document> findByUserIdOrderByUploadedAtDesc(Long userId);
    
    @org.springframework.data.jpa.repository.Query("SELECT DISTINCT d FROM Document d LEFT JOIN d.sharedWith s WHERE d.user.id = :userId OR s.id = :userId ORDER BY d.uploadedAt DESC")
    List<Document> findByOwnerOrSharedWith(@org.springframework.data.repository.query.Param("userId") Long userId);

    List<Document> findAllByOrderByUploadedAtDesc();
    long countByUserId(Long userId);
}
