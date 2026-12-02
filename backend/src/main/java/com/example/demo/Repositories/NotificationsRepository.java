package com.example.demo.Repositories;

import com.example.demo.Entities.Notifications;
import jakarta.persistence.LockModeType;
import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface NotificationsRepository extends JpaRepository<Notifications, Long> {
    List<Notifications> findByRecipientId(Long recipientId);

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("select n from Notifications n where n.notification_id = :id and n.recipientId = :recipient")
    Optional<Notifications> findForUpdate(@Param("id") Long id, @Param("recipient") Long recipientId);
}
