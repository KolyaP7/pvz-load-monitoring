package com.example.demo.Repositories;

import com.example.demo.Entities.Schedule;
import com.example.demo.Entities.Pvz;
import java.util.Collection;
import java.util.List;
import java.util.Optional;
import java.time.LocalDate;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;

public interface ScheduleRepository extends JpaRepository<Schedule, Long> {
    List<Schedule> findByPvzIn(Collection<Pvz> pickupPoints);
    long countByPvzIn(Collection<Pvz> points);

    @Modifying
    @Query("delete from Schedule r where r.pvz in :points")
    void deleteForPoints(@Param("points") Collection<Pvz> points);

    Optional<Schedule> findByPvzAndWorkDate(Pvz pvz, LocalDate workDate);
}
