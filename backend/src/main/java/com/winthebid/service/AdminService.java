package com.winthebid.service;

import com.winthebid.dto.AccountDtos.AdminStatsResponse;
import com.winthebid.dto.AuctionDtos.AuctionDetailResponse;
import com.winthebid.dto.AuctionDtos.AuctionSummaryResponse;
import com.winthebid.dto.UserDtos.UserResponse;
import com.winthebid.entity.AuctionStatus;
import com.winthebid.entity.Role;
import com.winthebid.entity.UserAccount;
import com.winthebid.exception.BadRequestException;
import com.winthebid.exception.NotFoundException;
import com.winthebid.repository.AuctionRepository;
import com.winthebid.repository.BidRepository;
import com.winthebid.repository.CategoryRepository;
import com.winthebid.repository.UserAccountRepository;
import com.winthebid.util.Pages;
import com.winthebid.util.SecurityUtils;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class AdminService {

    private final UserAccountRepository userAccountRepository;
    private final AuctionRepository auctionRepository;
    private final BidRepository bidRepository;
    private final CategoryRepository categoryRepository;
    private final AuctionService auctionService;
    private final AuctionMapper auctionMapper;

    @Transactional(readOnly = true)
    public AdminStatsResponse stats() {
        return new AdminStatsResponse(
                userAccountRepository.count(),
                userAccountRepository.countByActiveTrue(),
                auctionRepository.count(),
                auctionRepository.countByStatus(AuctionStatus.ACTIVE),
                auctionRepository.countByStatus(AuctionStatus.UPCOMING),
                bidRepository.count(),
                categoryRepository.count()
        );
    }

    @Transactional(readOnly = true)
    public Page<UserResponse> users(String query, int page, int size) {
        Page<UserAccount> result;
        if (query == null || query.isBlank()) {
            result = userAccountRepository.findAll(Pages.of(page, size));
        } else {
            String needle = query.trim();
            result = userAccountRepository.findByFullNameContainingIgnoreCaseOrEmailContainingIgnoreCase(
                    needle,
                    needle,
                    Pages.of(page, size)
            );
        }
        return result.map(auctionMapper::toUser);
    }

    @Transactional
    public UserResponse toggleActive(Long id) {
        UserAccount user = userAccountRepository.findById(id)
                .orElseThrow(() -> new NotFoundException("Account not found."));
        if (user.getId().equals(SecurityUtils.requirePrincipal().getId())) {
            throw new BadRequestException("You cannot change your own account status.");
        }
        if (user.getRole() == Role.ADMIN) {
            throw new BadRequestException("Administrator accounts stay active.");
        }
        user.setActive(!user.isActive());
        return auctionMapper.toUser(user);
    }

    @Transactional(readOnly = true)
    public Page<AuctionSummaryResponse> auctions(AuctionStatus status, int page, int size) {
        return auctionService.search(null, null, status, null, null, "ending", page, size);
    }

    @Transactional
    public AuctionDetailResponse forceCancel(Long id) {
        return auctionService.cancel(id, true);
    }
}
