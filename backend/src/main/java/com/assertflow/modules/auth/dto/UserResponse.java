package com.assertflow.modules.auth.dto;

import com.assertflow.modules.auth.Role;
import com.assertflow.modules.auth.UserStatus;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;

import java.util.UUID;

@Data
@Builder
@AllArgsConstructor
public class UserResponse {
    private UUID id;
    private String name;
    private String email;
    private Role role;
    private UserStatus status;
}
