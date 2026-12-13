package com.winthebid.dto;

import com.winthebid.entity.Role;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import java.time.Instant;

public final class UserDtos {

    private UserDtos() {
    }

    public record UserResponse(
            Long id,
            String fullName,
            String email,
            String phone,
            String bio,
            String avatarUrl,
            Role role,
            boolean active,
            int bidPoints,
            Instant createdAt
    ) {
    }

    public record UpdateProfileRequest(
            @NotBlank @Size(max = 120) String fullName,
            @Size(max = 40) String phone,
            @Size(max = 1000) String bio,
            @Size(max = 500) String avatarUrl
    ) {
    }

    public record ChangePasswordRequest(
            @NotBlank String currentPassword,
            @NotBlank @Size(min = 8, max = 100) String newPassword
    ) {
    }
}
