package com.winthebid.controller;

import com.winthebid.dto.AccountDtos.AdminStatsResponse;
import com.winthebid.dto.AuctionDtos.AuctionDetailResponse;
import com.winthebid.dto.AuctionDtos.AuctionSummaryResponse;
import com.winthebid.dto.UserDtos.UserResponse;
import com.winthebid.entity.AuctionStatus;
import com.winthebid.service.AdminService;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/admin")
@RequiredArgsConstructor
public class AdminController {

    private final AdminService adminService;

    @GetMapping("/stats")
    public AdminStatsResponse stats() {
        return adminService.stats();
    }

    @GetMapping("/users")
    public Page<UserResponse> users(
            @RequestParam(required = false) String query,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "12") int size
    ) {
        return adminService.users(query, page, size);
    }

    @PatchMapping("/users/{id}/toggle-active")
    public UserResponse toggleActive(@PathVariable Long id) {
        return adminService.toggleActive(id);
    }

    @GetMapping("/auctions")
    public Page<AuctionSummaryResponse> auctions(
            @RequestParam(required = false) AuctionStatus status,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "12") int size
    ) {
        return adminService.auctions(status, page, size);
    }

    @PostMapping("/auctions/{id}/cancel")
    public AuctionDetailResponse forceCancel(@PathVariable Long id) {
        return adminService.forceCancel(id);
    }
}