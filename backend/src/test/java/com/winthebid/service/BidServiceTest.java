package com.winthebid.service;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import com.winthebid.dto.AuctionDtos.PlaceBidRequest;
import com.winthebid.entity.Auction;
import com.winthebid.entity.AuctionStatus;
import com.winthebid.entity.Bid;
import com.winthebid.entity.Role;
import com.winthebid.entity.UserAccount;
import com.winthebid.exception.BadRequestException;
import com.winthebid.exception.ForbiddenException;
import com.winthebid.repository.AuctionRepository;
import com.winthebid.repository.BidRepository;
import com.winthebid.repository.UserAccountRepository;
import com.winthebid.security.UserPrincipal;
import java.math.BigDecimal;
import java.time.Instant;
import java.time.temporal.ChronoUnit;
import java.util.Optional;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.transaction.support.TransactionSynchronizationManager;

@ExtendWith(MockitoExtension.class)
class BidServiceTest {

    @Mock private AuctionRepository auctionRepository;
    @Mock private BidRepository bidRepository;
    @Mock private UserAccountRepository userAccountRepository;
    @Mock private AuctionLifecycleService lifecycleService;
    @Mock private NotificationService notificationService;
    @Mock private BidPointService bidPointService;
    @Mock private AuctionMapper auctionMapper;
    @Mock private SimpMessagingTemplate messagingTemplate;

    @InjectMocks
    private BidService bidService;

    private UserAccount seller;
    private UserAccount bidder;
    private Auction activeAuction;

    @BeforeEach
    void setUp() {
        TransactionSynchronizationManager.initSynchronization();

        seller = new UserAccount();
        seller.setId(1L);
        seller.setFullName("Seller One");
        seller.setEmail("seller@winthebid.com");
        seller.setRole(Role.USER);
        seller.setActive(true);

        bidder = new UserAccount();
        bidder.setId(2L);
        bidder.setFullName("Bidder Two");
        bidder.setEmail("bidder@winthebid.com");
        bidder.setPasswordHash("hashed");
        bidder.setRole(Role.USER);
        bidder.setActive(true);

        activeAuction = new Auction();
        activeAuction.setId(10L);
        activeAuction.setTitle("Vintage Mechanical Watch");
        activeAuction.setSeller(seller);
        activeAuction.setStartingPrice(new BigDecimal("100.00"));
        activeAuction.setCurrentHighestBid(new BigDecimal("100.00"));
        activeAuction.setMinBidIncrement(new BigDecimal("10.00"));
        activeAuction.setStartTime(Instant.now().minus(1, ChronoUnit.HOURS));
        activeAuction.setEndTime(Instant.now().plus(2, ChronoUnit.HOURS));
        activeAuction.setStatus(AuctionStatus.ACTIVE);

        UserPrincipal principal = new UserPrincipal(bidder);
        SecurityContextHolder.getContext().setAuthentication(
                new UsernamePasswordAuthenticationToken(principal, null, principal.getAuthorities())
        );
    }

    @AfterEach
    void tearDown() {
        SecurityContextHolder.clearContext();
        if (TransactionSynchronizationManager.isSynchronizationActive()) {
            TransactionSynchronizationManager.clearSynchronization();
        }
    }

    @Test
    void placeBid_succeedsWhenAmountMeetsMinimumIncrement() {
        when(auctionRepository.findByIdForUpdate(10L)).thenReturn(Optional.of(activeAuction));
        when(userAccountRepository.findByIdForUpdate(2L)).thenReturn(Optional.of(bidder));
        when(bidRepository.countByAuctionId(10L)).thenReturn(1L);
        when(bidRepository.findFirstByAuctionIdOrderByAmountDescCreatedAtAscIdAsc(10L)).thenReturn(Optional.empty());
        when(bidRepository.save(any(Bid.class))).thenAnswer(inv -> {
            Bid b = inv.getArgument(0);
            b.setId(99L);
            return b;
        });

        var response = bidService.placeBid(10L, new PlaceBidRequest(new BigDecimal("115.00")));

        assertEquals(new BigDecimal("115.00"), response.currentHighestBid());
        assertEquals(2L, response.bidCount());
        verify(bidPointService).award(2L, BidPointService.BID_ACCEPTED, "Bid activity · Vintage Mechanical Watch");
    }

    @Test
    void placeBid_rejectsBidBelowMinimumIncrement() {
        when(auctionRepository.findByIdForUpdate(10L)).thenReturn(Optional.of(activeAuction));
        when(userAccountRepository.findByIdForUpdate(2L)).thenReturn(Optional.of(bidder));
        when(bidRepository.countByAuctionId(10L)).thenReturn(1L);

        assertThrows(
                BadRequestException.class,
                () -> bidService.placeBid(10L, new PlaceBidRequest(new BigDecimal("105.00")))
        );
    }

    @Test
    void placeBid_rejectsSellerBiddingOnOwnAuction() {
        activeAuction.setSeller(bidder);
        when(auctionRepository.findByIdForUpdate(10L)).thenReturn(Optional.of(activeAuction));

        assertThrows(
                ForbiddenException.class,
                () -> bidService.placeBid(10L, new PlaceBidRequest(new BigDecimal("120.00")))
        );
    }

    @Test
    void placeBid_rejectsBidOnEndedAuction() {
        activeAuction.setStatus(AuctionStatus.ENDED);
        when(auctionRepository.findByIdForUpdate(10L)).thenReturn(Optional.of(activeAuction));

        assertThrows(
                BadRequestException.class,
                () -> bidService.placeBid(10L, new PlaceBidRequest(new BigDecimal("120.00")))
        );
    }
}