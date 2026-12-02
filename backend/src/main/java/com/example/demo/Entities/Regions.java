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

        public Regions(String name){
                this.name = name;
        }

        public Long getId() { return region_id; }
        public String getName() { return name; }
}
