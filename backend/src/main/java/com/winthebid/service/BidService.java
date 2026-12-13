package com.winthebid.service;

import com.winthebid.dto.AuctionDtos.BidResponse;
import com.winthebid.dto.AuctionDtos.LiveBidMessage;
import com.winthebid.dto.AuctionDtos.PlaceBidRequest;
import com.winthebid.dto.AuctionDtos.PlaceBidResponse;
import com.winthebid.entity.Auction;
import com.winthebid.entity.AuctionStatus;
import com.winthebid.entity.Bid;
import com.winthebid.entity.NotificationType;
import com.winthebid.entity.UserAccount;
import com.winthebid.exception.BadRequestException;
import com.winthebid.exception.ForbiddenException;
import com.winthebid.exception.NotFoundException;
import com.winthebid.repository.AuctionRepository;
import com.winthebid.repository.BidRepository;
import com.winthebid.repository.UserAccountRepository;
import com.winthebid.service.AuctionMapper;
import com.winthebid.util.SecurityUtils;
import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.Instant;
import java.util.List;
import java.util.Optional;
import lombok.RequiredArgsConstructor;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.transaction.support.TransactionSynchronization;
import org.springframework.transaction.support.TransactionSynchronizationManager;

@Service
@RequiredArgsConstructor
public class BidService {

    private final AuctionRepository auctionRepository;
    private final BidRepository bidRepository;
    private final UserAccountRepository userAccountRepository;
    private final AuctionLifecycleService lifecycleService;
    private final NotificationService notificationService;
    private final BidPointService bidPointService;
    private final AuctionMapper auctionMapper;
    private final SimpMessagingTemplate messagingTemplate;

    @Transactional(readOnly = true)
    public List<BidResponse> list(Long auctionId) {
        if (!auctionRepository.existsById(auctionId)) {
            throw new NotFoundException("Auction not found.");
        }
        return bidRepository.findByAuctionIdOrderByAmountDescCreatedAtAsc(auctionId).stream()
                .map(auctionMapper::toBid)
                .toList();
    }

    @Transactional
    public PlaceBidResponse placeBid(Long auctionId, PlaceBidRequest request) {
        var principal = SecurityUtils.requirePrincipal();
        Auction auction = auctionRepository.findByIdForUpdate(auctionId)
                .orElseThrow(() -> new NotFoundException("Auction not found."));
        Instant now = Instant.now();
        lifecycleService.applyTimeTransition(auction, now);

        if (auction.getSeller().getId().equals(principal.getId())) {
            throw new ForbiddenException("You cannot bid on your own listing.");
        }
        if (auction.getStatus() != AuctionStatus.ACTIVE
                || now.isBefore(auction.getStartTime())
                || !now.isBefore(auction.getEndTime())) {
            String message = auction.getStatus() == AuctionStatus.UPCOMING
                    ? "This auction has not opened yet."
                    : "This auction is not accepting bids.";
            throw new BadRequestException(message);
        }

        UserAccount bidder = userAccountRepository.findByIdForUpdate(principal.getId())
                .orElseThrow(() -> new NotFoundException("Account not found."));
        if (!bidder.isActive()) {
            throw new ForbiddenException("This account is suspended and cannot bid.");
        }

        long existingBids = bidRepository.countByAuctionId(auctionId);
        BigDecimal amount = request.amount().setScale(2, RoundingMode.HALF_UP);
        BigDecimal minimum = existingBids == 0
                ? auction.getStartingPrice()
                : auction.getCurrentHighestBid().add(auction.getMinBidIncrement());
        if (amount.compareTo(minimum) < 0) {
            throw new BadRequestException("Enter at least " + minimum.toPlainString() + ".");
        }

        Optional<Bid> previous = bidRepository.findFirstByAuctionIdOrderByAmountDescCreatedAtAscIdAsc(auctionId);
        Bid bid = new Bid();
        bid.setAuction(auction);
        bid.setBidder(bidder);
        bid.setAmount(amount);
        bid.setCreatedAt(now);
        Bid saved = bidRepository.save(bid);
        auction.setCurrentHighestBid(amount);

        if (previous.isPresent() && !previous.get().getBidder().getId().equals(bidder.getId())) {
            notificationService.notifyUser(
                    previous.get().getBidder(),
                    "Outbid on " + auction.getTitle(),
                    bidder.getFullName() + " bid " + amount.toPlainString() + ".",
                    NotificationType.OUTBID,
                    auction
            );
        }
        notificationService.notifyUser(
                bidder,
                "High bid on " + auction.getTitle(),
                "Your bid of " + amount.toPlainString() + " is leading.",
                NotificationType.BID,
                auction
        );
        bidPointService.award(bidder.getId(), BidPointService.BID_ACCEPTED, "Bid activity · " + auction.getTitle());

        long bidCount = existingBids + 1;
        LiveBidMessage message = new LiveBidMessage(
                auction.getId(),
                saved.getId(),
                amount,
                amount,
                bidder.getFullName(),
                now,
                bidCount
        );
        TransactionSynchronizationManager.registerSynchronization(new TransactionSynchronization() {
            @Override
            public void afterCommit() {
                messagingTemplate.convertAndSend("/topic/auctions/" + auctionId, message);
            }
        });
        return new PlaceBidResponse(auctionMapper.toBid(saved), amount, bidCount, BidPointService.BID_ACCEPTED);
    }
}
