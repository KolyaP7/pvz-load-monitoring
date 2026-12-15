package com.example.demo.Entities;


import jakarta.persistence.*;

@Entity
@Table(name="Pvz")
public class Pvz {
        protected Pvz() {}

        
        @Id
        @GeneratedValue(strategy = GenerationType.IDENTITY)
        private Long Pvz_id;

        @ManyToOne(fetch = FetchType.LAZY, optional = false)
        @JoinColumn(name = "Region_id", nullable = false)
        private Regions region;

        @Column(nullable=false)
        private String address;

        @Column(nullable=false)
        private String capacity_per_hour;

        @Column(unique = true)
        private String code;

        private String importRevision;

        public String getImportRevision() { return importRevision; }
        public void setImportRevision(String revision) { importRevision = revision; }

        public void updateDetails(String address, String capacityPerHour) {
                this.address = address;
                this.capacity_per_hour = capacityPerHour;
        }

        public Pvz(Regions region, String address, String capacity_per_hour){
                this(region, address, capacity_per_hour, null);
        }

        public Pvz(Regions region, String address, String capacity_per_hour, String code){
                this.code = code;
                this.region = region;
                this.address = address;
                this.capacity_per_hour = capacity_per_hour;
        }
        public void updateFromOneC(Regions region, String address, String capacityPerHour) {
                this.region = region;
                updateDetails(address, capacityPerHour);
        }

        public Long getId(){
                return this.Pvz_id;
        }

        public String getCode() { return code; }
        public Regions getRegion() { return region; }
        public String getAddress() { return address; }
        public String getCapacity_per_hour() { return capacity_per_hour; }
}
