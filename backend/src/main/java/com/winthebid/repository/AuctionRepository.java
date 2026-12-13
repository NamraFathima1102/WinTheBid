package com.winthebid.repository;

import com.winthebid.entity.Auction;
import com.winthebid.entity.AuctionStatus;
import jakarta.persistence.LockModeType;
import java.time.Instant;
import java.util.List;
import java.util.Optional;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface AuctionRepository extends JpaRepository<Auction, Long>, JpaSpecificationExecutor<Auction> {

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("select a from Auction a where a.id = :id")
    Optional<Auction> findByIdForUpdate(@Param("id") Long id);

    @Query("""
            select a.id from Auction a
            where (a.status = com.winthebid.entity.AuctionStatus.UPCOMING and a.startTime <= :now)
               or (a.status = com.winthebid.entity.AuctionStatus.ACTIVE and a.endTime <= :now)
            """)
    List<Long> findIdsNeedingTransition(@Param("now") Instant now);

    Page<Auction> findBySellerId(Long sellerId, Pageable pageable);

    Page<Auction> findByWinnerId(Long winnerId, Pageable pageable);

    @Query("""
            select distinct a from Auction a
            join Bid b on b.auction = a
            where b.bidder.id = :bidderId
            """)
    Page<Auction> findBidOnByBidder(@Param("bidderId") Long bidderId, Pageable pageable);

    @Query("""
            select distinct a from Auction a
            join Bid b on b.auction = a
            where b.bidder.id = :bidderId
              and a.status = com.winthebid.entity.AuctionStatus.ENDED
              and (a.winner is null or a.winner.id <> :bidderId)
            """)
    Page<Auction> findLostByBidder(@Param("bidderId") Long bidderId, Pageable pageable);

    long countByStatus(AuctionStatus status);

    long countByCategoryId(Long categoryId);
}
