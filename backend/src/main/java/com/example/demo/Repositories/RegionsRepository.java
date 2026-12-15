package com.example.demo.Repositories;

import com.example.demo.Entities.Regions;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.Optional;

public interface RegionsRepository extends JpaRepository<Regions, Long> {
    Optional<Regions> findByExternalId(Long externalId);
}
