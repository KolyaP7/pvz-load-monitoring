package com.example.demo.Repositories;

import com.example.demo.Entities.Schedule;
import com.example.demo.Entities.Pvz;
import java.util.Collection;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;

public interface ScheduleRepository extends JpaRepository<Schedule, Long> {
    List<Schedule> findByPvzIn(Collection<Pvz> pickupPoints);
}
