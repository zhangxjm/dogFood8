package com.crossborder.entity;

import jakarta.persistence.*;
import lombok.Data;
import lombok.EqualsAndHashCode;

@Data
@EqualsAndHashCode(callSuper = true)
@Entity
@Table(name = "user_profiles")
public class UserProfile extends BaseEntity {

    @Column(name = "username", nullable = false, unique = true, length = 64)
    private String username;

    @Column(name = "display_name", length = 128)
    private String displayName;

    @Column(name = "email", length = 128)
    private String email;

    @Column(name = "role", nullable = false, length = 32)
    private String role;

    @Column(name = "timezone", length = 64)
    private String timezone;

    @Column(name = "locale", length = 16)
    private String locale;

    @Column(name = "is_active")
    private Boolean isActive = true;

    @Column(name = "last_login")
    private String lastLogin;
}
