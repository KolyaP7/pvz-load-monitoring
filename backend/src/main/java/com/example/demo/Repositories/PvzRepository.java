package com.example.demo.Repositories;

import com.example.demo.Entities.Pvz;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.Optional;

public interface PvzRepository extends JpaRepository<Pvz, Long> {
    Optional<Pvz> findByCode(String code);
}
