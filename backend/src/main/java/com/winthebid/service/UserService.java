package com.winthebid.service;

import com.winthebid.dto.AccountDtos.BidPointsResponse;
import com.winthebid.dto.AccountDtos.NotificationResponse;
import com.winthebid.dto.AuctionDtos.AuctionSummaryResponse;
import com.winthebid.dto.AuctionDtos.MyBidResponse;
import com.winthebid.dto.UserDtos.ChangePasswordRequest;
import com.winthebid.dto.UserDtos.UpdateProfileRequest;
import com.winthebid.dto.UserDtos.UserResponse;
import com.winthebid.entity.Auction;
import com.winthebid.entity.AuctionStatus;
import com.winthebid.entity.Notification;
import com.winthebid.entity.UserAccount;
import com.winthebid.exception.BadRequestException;
import com.winthebid.exception.ForbiddenException;
import com.winthebid.exception.NotFoundException;
import com.winthebid.repository.AuctionRepository;
import com.winthebid.repository.BidPointTransactionRepository;
import com.winthebid.repository.BidRepository;
import com.winthebid.repository.NotificationRepository;
import com.winthebid.repository.UserAccountRepository;
import com.winthebid.util.Pages;
import com.winthebid.util.SecurityUtils;
import com.winthebid.util.Text;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class UserService {

    private final UserAccountRepository userAccountRepository;
    private final AuctionRepository auctionRepository;
    private final BidRepository bidRepository;
    private final NotificationRepository notificationRepository;
    private final BidPointTransactionRepository transactionRepository;
    private final AuctionMapper auctionMapper;
    private final PasswordEncoder passwordEncoder;

    @Transactional(readOnly = true)
    public UserResponse profile() {
        return auctionMapper.toUser(currentUser());
    }

    @Transactional
    public UserResponse updateProfile(UpdateProfileRequest request) {
        UserAccount user = currentUser();
        user.setFullName(request.fullName().trim());
        user.setPhone(Text.trimToNull(request.phone()));
        user.setBio(Text.trimToNull(request.bio()));
        user.setAvatarUrl(Text.trimToNull(request.avatarUrl()));
        return auctionMapper.toUser(user);
    }

    @Transactional
    public void changePassword(ChangePasswordRequest request) {
        UserAccount user = currentUser();
        if (!passwordEncoder.matches(request.currentPassword(), user.getPasswordHash())) {
            throw new BadRequestException("The current password is incorrect.");
        }
        if (request.currentPassword().equals(request.newPassword())) {
            throw new BadRequestException("Choose a different password.");
        }
        user.setPasswordHash(passwordEncoder.encode(request.newPassword()));
    }

    @Transactional(readOnly = true)
    public Page<AuctionSummaryResponse> myAuctions(int page, int size) {
        return auctionRepository.findBySellerId(currentUser().getId(), Pages.of(page, size))
                .map(auctionMapper::toSummary);
    }

    @Transactional(readOnly = true)
    public Page<MyBidResponse> myBids(int page, int size) {
        Long userId = currentUser().getId();
        return auctionRepository.findBidOnByBidder(userId, Pages.of(page, size))
                .map(auction -> new MyBidResponse(
                        auctionMapper.toSummary(auction),
                        bidRepository.findMaxAmount(auction.getId(), userId),
                        bidState(auction, userId)
                ));
    }

    @Transactional(readOnly = true)
    public Page<AuctionSummaryResponse> won(int page, int size) {
        return auctionRepository.findByWinnerId(currentUser().getId(), Pages.of(page, size))
                .map(auctionMapper::toSummary);
    }

    @Transactional(readOnly = true)
    public Page<AuctionSummaryResponse> lost(int page, int size) {
        return auctionRepository.findLostByBidder(currentUser().getId(), Pages.of(page, size))
                .map(auctionMapper::toSummary);
    }

    @Transactional(readOnly = true)
    public Page<NotificationResponse> notifications(int page, int size) {
        return notificationRepository.findByUserIdOrderByCreatedAtDesc(currentUser().getId(), Pages.of(page, size))
                .map(auctionMapper::toNotification);
    }

    @Transactional
    public NotificationResponse markRead(Long id) {
        Notification notification = notificationRepository.findById(id)
                .orElseThrow(() -> new NotFoundException("Notification not found."));
        if (!notification.getUser().getId().equals(currentUser().getId())) {
            throw new ForbiddenException("That notification belongs to another account.");
        }
        notification.setRead(true);
        return auctionMapper.toNotification(notification);
    }

    @Transactional
    public void markAllRead() {
        notificationRepository.markAllRead(currentUser().getId());
    }

    @Transactional(readOnly = true)
    public BidPointsResponse bidPoints() {
        UserAccount user = currentUser();
        return new BidPointsResponse(
                user.getBidPoints(),
                transactionRepository.findByUserIdOrderByCreatedAtDesc(user.getId()).stream()
                        .map(auctionMapper::toTransaction)
                        .toList()
        );
    }

    private String bidState(Auction auction, Long userId) {
        return switch (auction.getStatus()) {
            case ENDED -> auction.getWinner() != null && auction.getWinner().getId().equals(userId) ? "WON" : "LOST";
            case CANCELLED -> "CLOSED";
            case UPCOMING -> "SCHEDULED";
            case ACTIVE -> {
                var leader = bidRepository.findFirstByAuctionIdOrderByAmountDescCreatedAtAscIdAsc(auction.getId());
                boolean winning = leader.isPresent() && leader.get().getBidder().getId().equals(userId);
                yield winning ? "WINNING" : "OUTBID";
            }
        };
    }

    private UserAccount currentUser() {
        return userAccountRepository.findById(SecurityUtils.requirePrincipal().getId())
                .orElseThrow(() -> new NotFoundException("Account not found."));
    }
}
