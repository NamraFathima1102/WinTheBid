package com.winthebid.service;

import com.winthebid.dto.AccountDtos.BidPointTransactionResponse;
import com.winthebid.dto.AccountDtos.NotificationResponse;
import com.winthebid.dto.AuctionDtos.AuctionDetailResponse;
import com.winthebid.dto.AuctionDtos.AuctionImageResponse;
import com.winthebid.dto.AuctionDtos.AuctionSummaryResponse;
import com.winthebid.dto.AuctionDtos.BidResponse;
import com.winthebid.dto.AuctionDtos.SellerResponse;
import com.winthebid.dto.CategoryDtos.CategoryResponse;
import com.winthebid.dto.UserDtos.UserResponse;
import com.winthebid.entity.Auction;
import com.winthebid.entity.AuctionImage;
import com.winthebid.entity.Bid;
import com.winthebid.entity.BidPointTransaction;
import com.winthebid.entity.Category;
import com.winthebid.entity.Notification;
import com.winthebid.entity.UserAccount;
import com.winthebid.repository.AuctionImageRepository;
import com.winthebid.repository.BidRepository;
import java.util.List;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Component;

@Component
@RequiredArgsConstructor
public class AuctionMapper {

    private final AuctionImageRepository imageRepository;
    private final BidRepository bidRepository;

    public UserResponse toUser(UserAccount user) {
        return new UserResponse(
                user.getId(),
                user.getFullName(),
                user.getEmail(),
                user.getPhone(),
                user.getBio(),
                user.getAvatarUrl(),
                user.getRole(),
                user.isActive(),
                user.getBidPoints(),
                user.getCreatedAt()
        );
    }

    public CategoryResponse toCategory(Category category) {
        return new CategoryResponse(
                category.getId(),
                category.getName(),
                category.getDescription(),
                category.getIconName(),
                category.getCreatedAt()
        );
    }

    public AuctionSummaryResponse toSummary(Auction auction) {
        String primary = imageRepository
                .findFirstByAuctionIdOrderByPrimaryImageDescDisplayOrderAsc(auction.getId())
                .map(AuctionImage::getImageUrl)
                .orElse(null);
        return new AuctionSummaryResponse(
                auction.getId(),
                auction.getTitle(),
                auction.getDescription(),
                toCategory(auction.getCategory()),
                toSeller(auction.getSeller()),
                auction.getStartingPrice(),
                auction.getCurrentHighestBid(),
                auction.getMinBidIncrement(),
                auction.getStartTime(),
                auction.getEndTime(),
                auction.getStatus(),
                primary,
                bidRepository.countByAuctionId(auction.getId()),
                auction.getWinner() == null ? null : auction.getWinner().getId()
        );
    }

    public AuctionDetailResponse toDetail(Auction auction) {
        AuctionSummaryResponse summary = toSummary(auction);
        List<AuctionImageResponse> images = imageRepository.findByAuctionIdOrderByDisplayOrderAsc(auction.getId())
                .stream()
                .map(this::toImage)
                .toList();
        List<BidResponse> bids = bidRepository.findByAuctionIdOrderByAmountDescCreatedAtAsc(auction.getId())
                .stream()
                .map(this::toBid)
                .toList();
        return new AuctionDetailResponse(
                summary.id(),
                summary.title(),
                summary.description(),
                summary.category(),
                summary.seller(),
                summary.startingPrice(),
                summary.currentHighestBid(),
                summary.minBidIncrement(),
                summary.startTime(),
                summary.endTime(),
                summary.status(),
                summary.primaryImageUrl(),
                summary.bidCount(),
                summary.winnerId(),
                images,
                bids
        );
    }

    public BidResponse toBid(Bid bid) {
        return new BidResponse(
                bid.getId(),
                bid.getBidder().getId(),
                bid.getBidder().getFullName(),
                bid.getAmount(),
                bid.getCreatedAt()
        );
    }

    public NotificationResponse toNotification(Notification notification) {
        return new NotificationResponse(
                notification.getId(),
                notification.getTitle(),
                notification.getMessage(),
                notification.getType(),
                notification.isRead(),
                notification.getRelatedAuction() == null ? null : notification.getRelatedAuction().getId(),
                notification.getCreatedAt()
        );
    }

    public BidPointTransactionResponse toTransaction(BidPointTransaction transaction) {
        return new BidPointTransactionResponse(
                transaction.getId(),
                transaction.getPointsDelta(),
                transaction.getReason(),
                transaction.getCreatedAt()
        );
    }

    private AuctionImageResponse toImage(AuctionImage image) {
        return new AuctionImageResponse(image.getId(), image.getImageUrl(), image.isPrimaryImage(), image.getDisplayOrder());
    }

    private SellerResponse toSeller(UserAccount seller) {
        return new SellerResponse(seller.getId(), seller.getFullName(), seller.getAvatarUrl());
    }
}
