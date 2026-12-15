package com.example.demo.Entities;



import jakarta.persistence.*;
import java.time.LocalDate;

@Entity
@Table(name="Schedule")
public class Schedule {
        protected Schedule() {}
        
        @Id
        @GeneratedValue(strategy = GenerationType.IDENTITY)
        private Long schedule_pvz;

        // Связь с сущностью ПВЗ
        @ManyToOne(fetch = FetchType.LAZY, optional = false)
        @JoinColumn(name = "pvz_id", nullable = false)
        private Pvz pvz;


        @Column(nullable=false)
        private String open_time;

        @Column(nullable=false)
        private String close_time;

        private LocalDate workDate;
        private Boolean closed;

        public Schedule(Pvz pvz, String open_time, String close_time){
                this(pvz, open_time, close_time, null, false);
        }

        public Schedule(Pvz pvz, String open_time, String close_time, LocalDate workDate, boolean closed){
                this.workDate = workDate;
                this.closed = closed;
                this.pvz = pvz;
                this.open_time = open_time;
                this.close_time = close_time;
        }

        public void updateFromOneC(String openTime, String closeTime, boolean closed) {
                this.open_time = openTime;
                this.close_time = closeTime;
                this.closed = closed;
        }

        public Pvz getPvz() { return pvz; }
        public LocalDate getWorkDate() { return workDate; }
        public boolean isClosed() { return Boolean.TRUE.equals(closed); }
        public Long getId() { return schedule_pvz; }
        public String getOpen_time() { return open_time; }
        public String getClose_time() { return close_time; }
}
