package com.example.demo.Entities;



import jakarta.persistence.*;

@Entity
@Table(name="Regions")
public class Regions {
        protected Regions() {}
        
        @Id
        @GeneratedValue(strategy = GenerationType.IDENTITY)
        private Long region_id;
        
        @Column(nullable=false)
        private String name;

        @Column(unique=true)
        private Long externalId;

        public Regions(String name){
                this.name = name;
        }

        public Regions(Long externalId, String name){
                this.externalId = externalId;
                this.name = name;
        }

        public void setName(String name) { this.name = name; }
        public Long getExternalId() { return externalId; }
        public Long getId() { return region_id; }
        public String getName() { return name; }
}
