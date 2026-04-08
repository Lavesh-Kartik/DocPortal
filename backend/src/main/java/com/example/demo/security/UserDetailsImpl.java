package com.example.demo.security;

import com.example.demo.model.User;
import org.springframework.security.core.GrantedAuthority;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.userdetails.UserDetails;

import java.util.Collection;
import java.util.Collections;

public class UserDetailsImpl implements UserDetails {
    private Long id;
    private String shareCode;
    private String name;
    private String email;
    private String password;
    private com.example.demo.model.RoleType role;
    private Collection<? extends GrantedAuthority> authorities;

    public UserDetailsImpl(Long id, String shareCode, String name, String email, String password, com.example.demo.model.RoleType role, Collection<? extends GrantedAuthority> authorities) {
        this.id = id;
        this.shareCode = shareCode;
        this.name = name;
        this.email = email;
        this.password = password;
        this.role = role;
        this.authorities = authorities;
    }

    public static UserDetailsImpl build(User user) {
        GrantedAuthority authority = new SimpleGrantedAuthority("ROLE_" + user.getRole().name());

        return new UserDetailsImpl(
                user.getId(),
                user.getShareCode(),
                user.getName(),
                user.getEmail(),
                user.getPassword(),
                user.getRole(),
                Collections.singletonList(authority));
    }

    public Long getId() { return id; }
    public String getShareCode() { return shareCode; }
    public String getName() { return name; }
    public String getEmail() { return email; }
    public com.example.demo.model.RoleType getRole() { return role; }

    @Override
    public Collection<? extends GrantedAuthority> getAuthorities() { return authorities; }

    @Override
    public String getPassword() { return password; }

    @Override
    public String getUsername() { return email; }

    @Override
    public boolean isAccountNonExpired() { return true; }

    @Override
    public boolean isAccountNonLocked() { return true; }

    @Override
    public boolean isCredentialsNonExpired() { return true; }

    @Override
    public boolean isEnabled() { return true; }
}
