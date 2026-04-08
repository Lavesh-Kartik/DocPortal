package com.example.demo.dto.response;

import java.time.LocalDateTime;

public class DocumentResponse {
    private Long id;
    private String originalFileName;
    private String contentType;
    private Long fileSize;
    private LocalDateTime uploadedAt;
    private String uploaderName;
    private String uploaderEmail;

    public DocumentResponse(Long id, String originalFileName, String contentType, Long fileSize, LocalDateTime uploadedAt, String uploaderName, String uploaderEmail) {
        this.id = id;
        this.originalFileName = originalFileName;
        this.contentType = contentType;
        this.fileSize = fileSize;
        this.uploadedAt = uploadedAt;
        this.uploaderName = uploaderName;
        this.uploaderEmail = uploaderEmail;
    }

    public Long getId() { return id; }
    public String getOriginalFileName() { return originalFileName; }
    public String getContentType() { return contentType; }
    public Long getFileSize() { return fileSize; }
    public LocalDateTime getUploadedAt() { return uploadedAt; }
    public String getUploaderName() { return uploaderName; }
    public String getUploaderEmail() { return uploaderEmail; }
}
