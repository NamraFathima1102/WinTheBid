package com.winthebid.controller;

import com.winthebid.dto.AuctionDtos.BidResponse;
import com.winthebid.dto.AuctionDtos.PlaceBidRequest;
import com.winthebid.dto.AuctionDtos.PlaceBidResponse;
import com.winthebid.service.BidService;
import jakarta.validation.Valid;
import java.util.List;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/auctions/{auctionId}/bids")
@RequiredArgsConstructor
public class BidController {

    private final BidService bidService;

    @GetMapping
    public List<BidResponse> list(@PathVariable Long auctionId) {
        return bidService.list(auctionId);
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public PlaceBidResponse placeBid(
            @PathVariable Long auctionId,
            @Valid @RequestBody PlaceBidRequest request
    ) {
        return bidService.placeBid(auctionId, request);
    }
}