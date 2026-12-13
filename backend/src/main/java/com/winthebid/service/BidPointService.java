package com.winthebid.service;

import com.winthebid.entity.BidPointTransaction;
import com.winthebid.entity.UserAccount;
import com.winthebid.exception.NotFoundException;
import com.winthebid.repository.BidPointTransactionRepository;
import com.winthebid.repository.UserAccountRepository;
import com.winthebid.util.Text;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class BidPointService {

    public static final int BID_ACCEPTED = 5;
    public static final int AUCTION_WON = 25;
    public static final int AUCTION_SOLD = 15;
    public static final int WELCOME = 500;

    private final UserAccountRepository userAccountRepository;
    private final BidPointTransactionRepository transactionRepository;

    @Transactional
    public void award(Long userId, int delta, String reason) {
        UserAccount user = userAccountRepository.findByIdForUpdate(userId)
                .orElseThrow(() -> new NotFoundException("Account not found."));
        int updated = Math.max(0, user.getBidPoints() + delta);
        user.setBidPoints(updated);
        BidPointTransaction transaction = new BidPointTransaction();
        transaction.setUser(user);
        transaction.setPointsDelta(delta);
        transaction.setReason(Text.limit(reason, 200));
        transactionRepository.save(transaction);
    }
}
