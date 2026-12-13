package com.winthebid.repository;

import com.winthebid.entity.BidPointTransaction;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;

public interface BidPointTransactionRepository extends JpaRepository<BidPointTransaction, Long> {

    List<BidPointTransaction> findByUserIdOrderByCreatedAtDesc(Long userId);
}
