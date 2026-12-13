package com.winthebid.repository;

import com.winthebid.entity.AuctionImage;
import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;

public interface AuctionImageRepository extends JpaRepository<AuctionImage, Long> {

    List<AuctionImage> findByAuctionIdOrderByDisplayOrderAsc(Long auctionId);

    Optional<AuctionImage> findFirstByAuctionIdOrderByPrimaryImageDescDisplayOrderAsc(Long auctionId);

    long countByAuctionId(Long auctionId);
}
