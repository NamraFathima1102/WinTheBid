package com.winthebid.controller;

import com.winthebid.dto.AuctionDtos.AuctionDetailResponse;
import com.winthebid.dto.AuctionDtos.AuctionImageResponse;
import com.winthebid.dto.AuctionDtos.AuctionSummaryResponse;
import com.winthebid.dto.AuctionDtos.WriteAuctionRequest;
import com.winthebid.entity.AuctionStatus;
import com.winthebid.service.AuctionService;
import com.winthebid.util.SecurityUtils;
import jakarta.validation.Valid;
import java.math.BigDecimal;
import java.util.List;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.data.domain.Page;
import org.springframework.web.multipart.MultipartFile;

@RestController
@RequestMapping("/api/auctions")
@RequiredArgsConstructor
public class AuctionController {

    private final AuctionService auctionService;

    @GetMapping
    public Page<AuctionSummaryResponse> list(
            @RequestParam(required = false) String keyword,
            @RequestParam(required = false) Long categoryId,
            @RequestParam(required = false) AuctionStatus status,
            @RequestParam(required = false) BigDecimal minPrice,
            @RequestParam(required = false) BigDecimal maxPrice,
            @RequestParam(defaultValue = "ending") String sortBy,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "12") int size
    ) {
        return auctionService.search(keyword, categoryId, status, minPrice, maxPrice, sortBy, page, size);
    }

    @GetMapping("/{id}")
    public AuctionDetailResponse get(@PathVariable Long id) {
        return auctionService.get(id);
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public AuctionDetailResponse create(@Valid @RequestBody WriteAuctionRequest request) {
        return auctionService.create(request);
    }

    @PutMapping("/{id}")
    public AuctionDetailResponse update(@PathVariable Long id, @Valid @RequestBody WriteAuctionRequest request) {
        return auctionService.update(id, request, SecurityUtils.isAdmin());
    }

    @PostMapping("/{id}/cancel")
    public AuctionDetailResponse cancel(@PathVariable Long id) {
        return auctionService.cancel(id, SecurityUtils.isAdmin());
    }

    @PostMapping(value = "/{id}/images", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    @ResponseStatus(HttpStatus.CREATED)
    public List<AuctionImageResponse> upload(
            @PathVariable Long id,
            @RequestParam("files") List<MultipartFile> files
    ) {
        return auctionService.addImages(id, files, SecurityUtils.isAdmin());
    }
}
