package com.winthebid.service;

import com.winthebid.dto.AuctionDtos.AuctionDetailResponse;
import com.winthebid.dto.AuctionDtos.AuctionImageResponse;
import com.winthebid.dto.AuctionDtos.AuctionSummaryResponse;
import com.winthebid.dto.AuctionDtos.WriteAuctionRequest;
import com.winthebid.entity.Auction;
import com.winthebid.entity.AuctionImage;
import com.winthebid.entity.AuctionStatus;
import com.winthebid.entity.Category;
import com.winthebid.entity.UserAccount;
import com.winthebid.exception.BadRequestException;
import com.winthebid.exception.ForbiddenException;
import com.winthebid.exception.NotFoundException;
import com.winthebid.repository.AuctionImageRepository;
import com.winthebid.repository.AuctionRepository;
import com.winthebid.repository.BidRepository;
import com.winthebid.repository.CategoryRepository;
import com.winthebid.repository.UserAccountRepository;
import com.winthebid.util.SecurityUtils;
import jakarta.persistence.criteria.CriteriaBuilder;
import jakarta.persistence.criteria.CriteriaQuery;
import jakarta.persistence.criteria.Order;
import jakarta.persistence.criteria.Predicate;
import jakarta.persistence.criteria.Root;
import jakarta.persistence.criteria.Subquery;
import java.math.BigDecimal;
import java.time.Instant;
import java.util.ArrayList;
import java.util.List;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

@Service
@RequiredArgsConstructor
public class AuctionService {

    private static final int MAX_IMAGES = 8;

    private final AuctionRepository auctionRepository;
    private final AuctionImageRepository imageRepository;
    private final BidRepository bidRepository;
    private final CategoryRepository categoryRepository;
    private final UserAccountRepository userAccountRepository;
    private final AuctionMapper auctionMapper;
    private final FileStorageService fileStorageService;
    private final AuctionLifecycleService lifecycleService;

    @Transactional(readOnly = true)
    public Page<AuctionSummaryResponse> search(
            String keyword,
            Long categoryId,
            AuctionStatus status,
            BigDecimal minPrice,
            BigDecimal maxPrice,
            String sortBy,
            int page,
            int size
    ) {
        String sort = normalizeSort(sortBy);
        Specification<Auction> specification = (root, query, builder) -> {
            List<Predicate> predicates = new ArrayList<>();
            if (keyword != null && !keyword.isBlank()) {
                String like = "%" + keyword.trim().toLowerCase() + "%";
                predicates.add(builder.or(
                        builder.like(builder.lower(root.get("title")), like),
                        builder.like(builder.lower(root.get("description")), like)
                ));
            }
            if (categoryId != null) {
                predicates.add(builder.equal(root.get("category").get("id"), categoryId));
            }
            if (status != null) {
                predicates.add(builder.equal(root.get("status"), status));
            }
            if (minPrice != null) {
                predicates.add(builder.greaterThanOrEqualTo(root.get("currentHighestBid"), minPrice));
            }
            if (maxPrice != null) {
                predicates.add(builder.lessThanOrEqualTo(root.get("currentHighestBid"), maxPrice));
            }
            if (query != null && Auction.class.equals(query.getResultType())) {
                query.orderBy(orderBy(root, query, builder, sort));
            }
            if (predicates.isEmpty()) {
                return builder.conjunction();
            }
            return builder.and(predicates.toArray(Predicate[]::new));
        };
        int safePage = Math.max(page, 0);
        int safeSize = Math.min(Math.max(size, 1), 50);
        return auctionRepository.findAll(specification, PageRequest.of(safePage, safeSize, Sort.unsorted()))
                .map(auctionMapper::toSummary);
    }

    @Transactional(readOnly = true)
    public AuctionDetailResponse get(Long id) {
        return auctionMapper.toDetail(requireAuction(id));
    }

    @Transactional
    public AuctionDetailResponse create(WriteAuctionRequest request) {
        UserAccount seller = currentUser();
        Category category = requireCategory(request.categoryId());
        validateSchedule(request.startTime(), request.endTime(), true);
        Auction auction = new Auction();
        auction.setSeller(seller);
        auction.setCategory(category);
        auction.setTitle(request.title().trim());
        auction.setDescription(request.description().trim());
        auction.setStartingPrice(request.startingPrice());
        auction.setMinBidIncrement(request.minBidIncrement());
        auction.setCurrentHighestBid(request.startingPrice());
        auction.setStartTime(request.startTime());
        auction.setEndTime(request.endTime());
        auction.setStatus(AuctionStatus.UPCOMING);
        auction = auctionRepository.save(auction);
        lifecycleService.applyTimeTransition(auction, Instant.now());
        return auctionMapper.toDetail(auction);
    }

    @Transactional
    public AuctionDetailResponse update(Long id, WriteAuctionRequest request, boolean admin) {
        Auction auction = requireAuction(id);
        assertOpen(auction);
        assertCanManage(auction, admin);
        boolean hasBids = bidRepository.countByAuctionId(id) > 0;
        if (hasBids && !admin) {
            throw new ForbiddenException("This listing has bids and can only be changed by an administrator.");
        }
        if (hasBids) {
            if (request.startingPrice().compareTo(auction.getStartingPrice()) != 0
                    || request.minBidIncrement().compareTo(auction.getMinBidIncrement()) != 0
                    || !request.startTime().equals(auction.getStartTime())) {
                throw new BadRequestException("Price, increment, and start time stay fixed after the first bid.");
            }
        }
        validateSchedule(request.startTime(), request.endTime(), !hasBids);
        auction.setCategory(requireCategory(request.categoryId()));
        auction.setTitle(request.title().trim());
        auction.setDescription(request.description().trim());
        if (!hasBids) {
            auction.setStartingPrice(request.startingPrice());
            auction.setMinBidIncrement(request.minBidIncrement());
            auction.setCurrentHighestBid(request.startingPrice());
            auction.setStartTime(request.startTime());
        }
        auction.setEndTime(request.endTime());
        lifecycleService.applyTimeTransition(auction, Instant.now());
        return auctionMapper.toDetail(auction);
    }

    @Transactional
    public AuctionDetailResponse cancel(Long id, boolean admin) {
        Auction auction = requireAuction(id);
        if (auction.getStatus() == AuctionStatus.ENDED) {
            throw new BadRequestException("Ended auctions stay on the record.");
        }
        if (auction.getStatus() == AuctionStatus.CANCELLED) {
            throw new BadRequestException("This listing is already cancelled.");
        }
        assertCanManage(auction, admin);
        if (bidRepository.countByAuctionId(id) > 0 && !admin) {
            throw new ForbiddenException("Listings with bids can only be cancelled by an administrator.");
        }
        auction.setStatus(AuctionStatus.CANCELLED);
        return auctionMapper.toDetail(auction);
    }

    @Transactional
    public List<AuctionImageResponse> addImages(Long id, List<MultipartFile> files, boolean admin) {
        if (files == null || files.isEmpty()) {
            throw new BadRequestException("Choose at least one image.");
        }
        Auction auction = requireAuction(id);
        if (auction.getStatus() == AuctionStatus.ENDED || auction.getStatus() == AuctionStatus.CANCELLED) {
            throw new BadRequestException("Images can only be added while the listing is open.");
        }
        assertCanManage(auction, admin);
        long existing = imageRepository.countByAuctionId(id);
        if (existing + files.size() > MAX_IMAGES) {
            throw new BadRequestException("A listing can have at most " + MAX_IMAGES + " images.");
        }
        List<AuctionImageResponse> saved = new ArrayList<>();
        int order = (int) existing;
        for (MultipartFile file : files) {
            AuctionImage image = new AuctionImage();
            image.setAuction(auction);
            image.setImageUrl(fileStorageService.store(file));
            image.setPrimaryImage(existing == 0 && order == 0);
            image.setDisplayOrder(order);
            order += 1;
            AuctionImage stored = imageRepository.save(image);
            saved.add(new AuctionImageResponse(
                    stored.getId(),
                    stored.getImageUrl(),
                    stored.isPrimaryImage(),
                    stored.getDisplayOrder()
            ));
        }
        return saved;
    }

    private void assertCanManage(Auction auction, boolean admin) {
        if (admin) {
            return;
        }
        if (!auction.getSeller().getId().equals(SecurityUtils.requirePrincipal().getId())) {
            throw new ForbiddenException("Only the seller can change this listing.");
        }
    }

    private void assertOpen(Auction auction) {
        if (auction.getStatus() == AuctionStatus.ENDED || auction.getStatus() == AuctionStatus.CANCELLED) {
            throw new BadRequestException("Closed listings cannot be edited.");
        }
    }

    private void validateSchedule(Instant start, Instant end, boolean endMustBeFuture) {
        if (!end.isAfter(start)) {
            throw new BadRequestException("End time has to be after the start.");
        }
        if (endMustBeFuture && !end.isAfter(Instant.now())) {
            throw new BadRequestException("End time has to be in the future.");
        }
    }

    private String normalizeSort(String sortBy) {
        String sort = sortBy == null || sortBy.isBlank() ? "ending" : sortBy.trim();
        return switch (sort) {
            case "ending", "newest", "price-asc", "price-desc", "bids" -> sort;
            default -> throw new BadRequestException("Unknown sort. Use ending, newest, price-asc, price-desc, or bids.");
        };
    }

    private Order orderBy(Root<Auction> root, CriteriaQuery<?> query, CriteriaBuilder builder, String sort) {
        return switch (sort) {
            case "newest" -> builder.desc(root.get("createdAt"));
            case "price-asc" -> builder.asc(root.get("currentHighestBid"));
            case "price-desc" -> builder.desc(root.get("currentHighestBid"));
            case "bids" -> {
                Subquery<Long> count = query.subquery(Long.class);
                Root<com.winthebid.entity.Bid> bid = count.from(com.winthebid.entity.Bid.class);
                count.select(builder.count(bid));
                count.where(builder.equal(bid.get("auction"), root));
                yield builder.desc(count);
            }
            default -> builder.asc(root.get("endTime"));
        };
    }

    private Auction requireAuction(Long id) {
        return auctionRepository.findById(id).orElseThrow(() -> new NotFoundException("Auction not found."));
    }

    private Category requireCategory(Long id) {
        return categoryRepository.findById(id).orElseThrow(() -> new NotFoundException("Category not found."));
    }

    private UserAccount currentUser() {
        return userAccountRepository.findById(SecurityUtils.requirePrincipal().getId())
                .orElseThrow(() -> new NotFoundException("Account not found."));
    }
}
