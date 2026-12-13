package com.winthebid.service;

import lombok.RequiredArgsConstructor;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;

@Component
@RequiredArgsConstructor
public class AuctionScheduler {

    private final AuctionLifecycleService auctionLifecycleService;

    @Scheduled(fixedRate = 10000)
    public void transitionAuctions() {
        auctionLifecycleService.transitionDueAuctions();
    }
}
