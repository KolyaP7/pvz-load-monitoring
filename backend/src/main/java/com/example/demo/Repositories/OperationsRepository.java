package com.example.demo.Repositories;

import com.example.demo.Entities.Operations;
import com.example.demo.Entities.Pvz;
import java.util.Collection;
import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface OperationsRepository extends JpaRepository<Operations, Long> {
    List<Operations> findByPvzIn(Collection<Pvz> pickupPoints);
    long countByPvzIn(Collection<Pvz> points);

    @Modifying
    @Query("delete from Operations r where r.pvz in :points")
    void deleteForPoints(@Param("points") Collection<Pvz> points);

    @Query("select count(r) > 0 from Operations r where r.sourceId in :ids and r.pvz not in :points")
    boolean hasConflicts(@Param("ids") Collection<Long> ids, @Param("points") Collection<Pvz> points);

    Optional<Operations> findBySourceId(Long sourceId);

    @Query("select operation.sourceId from Operations operation where operation.sourceId between :first and :last")
    List<Long> findSourceIdsBetween(@Param("first") Long first, @Param("last") Long last);
}
