package com.winthebid.dto;

import com.winthebid.entity.AuctionStatus;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Digits;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import java.math.BigDecimal;
import java.time.Instant;
import java.util.List;

public final class AuctionDtos {

    private AuctionDtos() {
    }

    public record SellerResponse(Long id, String fullName, String avatarUrl) {
    }

    public record AuctionImageResponse(Long id, String imageUrl, boolean primary, int displayOrder) {
    }

    public record BidResponse(
            Long id,
            Long bidderId,
            String bidderName,
            BigDecimal amount,
            Instant createdAt
    ) {
    }

    public record AuctionSummaryResponse(
            Long id,
            String title,
            String description,
            CategoryDtos.CategoryResponse category,
            SellerResponse seller,
            BigDecimal startingPrice,
            BigDecimal currentHighestBid,
            BigDecimal minBidIncrement,
            Instant startTime,
            Instant endTime,
            AuctionStatus status,
            String primaryImageUrl,
            long bidCount,
            Long winnerId
    ) {
    }

    public record AuctionDetailResponse(
            Long id,
            String title,
            String description,
            CategoryDtos.CategoryResponse category,
            SellerResponse seller,
            BigDecimal startingPrice,
            BigDecimal currentHighestBid,
            BigDecimal minBidIncrement,
            Instant startTime,
            Instant endTime,
            AuctionStatus status,
            String primaryImageUrl,
            long bidCount,
            Long winnerId,
            List<AuctionImageResponse> images,
            List<BidResponse> bids
    ) {
    }

    public record WriteAuctionRequest(
            @NotBlank @Size(min = 4, max = 160) String title,
            @NotBlank @Size(min = 20, max = 4000) String description,
            @NotNull Long categoryId,
            @NotNull @DecimalMin(value = "0.01") @Digits(integer = 10, fraction = 2) BigDecimal startingPrice,
            @NotNull @DecimalMin(value = "0.01") @Digits(integer = 10, fraction = 2) BigDecimal minBidIncrement,
            @NotNull Instant startTime,
            @NotNull Instant endTime
    ) {
    }

    public record PlaceBidRequest(
            @NotNull @DecimalMin(value = "0.01") @Digits(integer = 10, fraction = 2) BigDecimal amount
    ) {
    }

    public record PlaceBidResponse(
            BidResponse bid,
            BigDecimal currentHighestBid,
            long bidCount,
            int pointsAwarded
    ) {
    }

    public record LiveBidMessage(
            Long auctionId,
            Long bidId,
            BigDecimal amount,
            BigDecimal currentHighestBid,
            String bidderName,
            Instant createdAt,
            long bidCount
    ) {
    }

    public record MyBidResponse(
            AuctionSummaryResponse auction,
            BigDecimal myHighestBid,
            String state
    ) {
    }
}
