package com.example.demo.Repositories;

import com.example.demo.Entities.Operations;
import com.example.demo.Entities.Pvz;
import java.util.Collection;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface OperationsRepository extends JpaRepository<Operations, Long> {
    List<Operations> findByPvzIn(Collection<Pvz> pickupPoints);

    @Query("select operation.sourceId from Operations operation where operation.sourceId between :first and :last")
    List<Long> findSourceIdsBetween(@Param("first") Long first, @Param("last") Long last);
}
