package com.winthebid.dto;

import com.winthebid.entity.NotificationType;
import java.time.Instant;
import java.util.List;

public final class AccountDtos {

    private AccountDtos() {
    }

    public record NotificationResponse(
            Long id,
            String title,
            String message,
            NotificationType type,
            boolean read,
            Long relatedAuctionId,
            Instant createdAt
    ) {
    }

    public record BidPointTransactionResponse(
            Long id,
            int pointsDelta,
            String reason,
            Instant createdAt
    ) {
    }

    public record BidPointsResponse(
            int balance,
            List<BidPointTransactionResponse> transactions
    ) {
    }

    public record AdminStatsResponse(
            long users,
            long activeUsers,
            long auctions,
            long liveAuctions,
            long upcomingAuctions,
            long bids,
            long categories
    ) {
    }
}
