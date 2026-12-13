package com.winthebid.controller;

import com.winthebid.dto.AccountDtos.BidPointsResponse;
import com.winthebid.dto.AccountDtos.NotificationResponse;
import com.winthebid.dto.AuctionDtos.AuctionSummaryResponse;
import com.winthebid.dto.AuctionDtos.MyBidResponse;
import com.winthebid.dto.UserDtos.ChangePasswordRequest;
import com.winthebid.dto.UserDtos.UpdateProfileRequest;
import com.winthebid.dto.UserDtos.UserResponse;
import com.winthebid.service.UserService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/users/me")
@RequiredArgsConstructor
public class UserController {

    private final UserService userService;

    @GetMapping
    public UserResponse profile() {
        return userService.profile();
    }

    @PutMapping
    public UserResponse updateProfile(@Valid @RequestBody UpdateProfileRequest request) {
        return userService.updateProfile(request);
    }

    @PutMapping("/password")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void changePassword(@Valid @RequestBody ChangePasswordRequest request) {
        userService.changePassword(request);
    }

    @GetMapping("/auctions")
    public Page<AuctionSummaryResponse> myAuctions(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "12") int size
    ) {
        return userService.myAuctions(page, size);
    }

    @GetMapping("/bids")
    public Page<MyBidResponse> myBids(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "12") int size
    ) {
        return userService.myBids(page, size);
    }

    @GetMapping("/won")
    public Page<AuctionSummaryResponse> won(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "12") int size
    ) {
        return userService.won(page, size);
    }

    @GetMapping("/lost")
    public Page<AuctionSummaryResponse> lost(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "12") int size
    ) {
        return userService.lost(page, size);
    }

    @GetMapping("/notifications")
    public Page<NotificationResponse> notifications(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size
    ) {
        return userService.notifications(page, size);
    }

    @PatchMapping("/notifications/{id}/read")
    public NotificationResponse markRead(@PathVariable Long id) {
        return userService.markRead(id);
    }

    @PatchMapping("/notifications/read-all")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void markAllRead() {
        userService.markAllRead();
    }

    @GetMapping("/bid-points")
    public BidPointsResponse bidPoints() {
        return userService.bidPoints();
    }
}