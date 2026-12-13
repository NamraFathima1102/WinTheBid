package com.winthebid.service;

import com.winthebid.entity.Auction;
import com.winthebid.entity.AuctionStatus;
import com.winthebid.entity.Bid;
import com.winthebid.entity.NotificationType;
import com.winthebid.entity.UserAccount;
import com.winthebid.repository.AuctionRepository;
import com.winthebid.repository.BidRepository;
import java.time.Instant;
import java.util.Optional;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class AuctionLifecycleService {

    private final AuctionRepository auctionRepository;
    private final BidRepository bidRepository;
    private final NotificationService notificationService;
    private final BidPointService bidPointService;

    @Transactional
    public void transitionDueAuctions() {
        Instant now = Instant.now();
        for (Long id : auctionRepository.findIdsNeedingTransition(now)) {
            auctionRepository.findByIdForUpdate(id).ifPresent(auction -> applyTimeTransition(auction, now));
        }
    }

    public void applyTimeTransition(Auction auction, Instant now) {
        if (auction.getStatus() == AuctionStatus.CANCELLED || auction.getStatus() == AuctionStatus.ENDED) {
            return;
        }
        if (now.isBefore(auction.getStartTime())) {
            auction.setStatus(AuctionStatus.UPCOMING);
            return;
        }
        if (!now.isBefore(auction.getEndTime())) {
            settle(auction);
            return;
        }
        auction.setStatus(AuctionStatus.ACTIVE);
    }

    private void settle(Auction auction) {
        if (auction.getStatus() == AuctionStatus.ENDED) {
            return;
        }
        Optional<Bid> top = bidRepository.findFirstByAuctionIdOrderByAmountDescCreatedAtAscIdAsc(auction.getId());
        if (top.isPresent()) {
            UserAccount winner = top.get().getBidder();
            UserAccount seller = auction.getSeller();
            auction.setWinner(winner);
            notificationService.notifyUser(
                    winner,
                    "You won " + auction.getTitle(),
                    "Your bid of " + top.get().getAmount().toPlainString() + " stood when the auction closed.",
                    NotificationType.WON,
                    auction
            );
            bidPointService.award(winner.getId(), BidPointService.AUCTION_WON, "Won · " + auction.getTitle());
            notificationService.notifyUser(
                    seller,
                    "Sold: " + auction.getTitle(),
                    winner.getFullName() + " won with " + top.get().getAmount().toPlainString() + ".",
                    NotificationType.SOLD,
                    auction
            );
            bidPointService.award(seller.getId(), BidPointService.AUCTION_SOLD, "Sold · " + auction.getTitle());
        }
        auction.setStatus(AuctionStatus.ENDED);
    }
}
