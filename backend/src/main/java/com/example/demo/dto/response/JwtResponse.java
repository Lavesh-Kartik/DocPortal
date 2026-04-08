package com.example.demo.dto.response;

import com.example.demo.model.RoleType;

public class JwtResponse {
    private String token;
    private String type = "Bearer";
    private Long id;
    private String shareCode;
    private String name;
    private String email;
    private RoleType role;

    public JwtResponse(String accessToken, Long id, String shareCode, String name, String email, RoleType role) {
        this.token = accessToken;
        this.id = id;
        this.shareCode = shareCode;
        this.name = name;
        this.email = email;
        this.role = role;
    }

    public String getToken() { return token; }
    public void setToken(String token) { this.token = token; }
    public String getType() { return type; }
    public void setType(String type) { this.type = type; }
    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public String getShareCode() { return shareCode; }
    public void setShareCode(String shareCode) { this.shareCode = shareCode; }
    public String getName() { return name; }
    public void setName(String name) { this.name = name; }
    public String getEmail() { return email; }
    public void setEmail(String email) { this.email = email; }
    public RoleType getRole() { return role; }
    public void setRole(RoleType role) { this.role = role; }
}
