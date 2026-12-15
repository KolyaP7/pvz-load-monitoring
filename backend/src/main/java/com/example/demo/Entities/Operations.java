package com.example.demo.Entities;

import jakarta.persistence.*;

@Entity
@Table(name = "Operations")
public class Operations{
        protected Operations() {}
        
        @Id
        @GeneratedValue(strategy = GenerationType.IDENTITY)
        private Long operation_id;

        // Связь с сущностью ПВЗ
        @ManyToOne(fetch = FetchType.LAZY, optional = false)
        @JoinColumn(name = "pvz_id", nullable = false)
        private Pvz pvz;

        @Column
        private String timestamp;

        // IN, OUT, RETURN
        @Column(nullable=false)
        private String type;

        @Column(unique = true)
        private Long sourceId;

        public Operations(Pvz pvz, String timestamp, String type){
                this(pvz, timestamp, type, null);
        }

        public Operations(Pvz pvz, String timestamp, String type, Long sourceId){
                this.sourceId = sourceId;
                this.pvz = pvz;
                this.timestamp = timestamp;
                this.type = type;
        }

        public void updateFromOneC(Pvz pvz, String timestamp, String type) {
                this.pvz = pvz;
                this.timestamp = timestamp;
                this.type = type;
        }

        public Pvz getPvz() { return pvz; }
        public Long getSourceId() { return sourceId; }
        public Long getId() { return operation_id; }
        public String getTimestamp() { return timestamp; }
        public String getType() { return type; }
}
