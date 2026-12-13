package com.winthebid.repository;

import com.winthebid.entity.Bid;
import java.math.BigDecimal;
import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface BidRepository extends JpaRepository<Bid, Long> {

    long countByAuctionId(Long auctionId);

    @EntityGraph(attributePaths = "bidder")
    Optional<Bid> findFirstByAuctionIdOrderByAmountDescCreatedAtAscIdAsc(Long auctionId);

    @EntityGraph(attributePaths = "bidder")
    List<Bid> findByAuctionIdOrderByAmountDescCreatedAtAsc(Long auctionId);

    @Query("""
            select max(b.amount) from Bid b
            where b.auction.id = :auctionId and b.bidder.id = :bidderId
            """)
    BigDecimal findMaxAmount(@Param("auctionId") Long auctionId, @Param("bidderId") Long bidderId);
}
