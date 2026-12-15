package com.example.demo.Entities;


import java.util.HashSet;
import java.util.Set;


import jakarta.persistence.*;

@Entity
@Table(name = "Users")
public class User {
        protected User() {}

        
        @Id
        @GeneratedValue(strategy = GenerationType.IDENTITY)
        private Long User_id;

        // СВЯЗЬ С СУЩНОСТЬЮ ПВЗ
        @ManyToMany
        @JoinTable(
                name="user_pvz",
                joinColumns = @JoinColumn(name = "User_id"),
                inverseJoinColumns = @JoinColumn(name = "Pvz_id")
        )
        private Set<Pvz> pickupPoints = new HashSet<>();

        @ManyToOne(fetch = FetchType.LAZY, optional = false)
        @JoinColumn(name = "region_id", nullable = false)
        private Regions region;

        @Column(nullable = false, unique = true)
        private String login;

        @Column(nullable = false)
        private String password;

        // Роль пользователя: оператор ПВЗ, супервайзер региона, операционный аналитик
        @Column(nullable = false)
        private String role;

        @Column(nullable = false)
        private String name;

        @Column(nullable = false)
        private String last_name;

        @Column(nullable = false)
        private String email;

        public User(Set<Pvz> pickupPoints, Regions region, String login, String password, String role, String name, String last_name, String email){
                this.pickupPoints = pickupPoints;
                this.region = region;
                this.login = login;
                this.password = password;
                this.role = role;
                this.name = name;
                this.last_name = last_name;
                this.email = email;
        }

        public void updateFromOneC(Set<Pvz> pickupPoints, Regions region, String password, String role,
                String name, String lastName, String email) {
                this.pickupPoints.clear();
                this.pickupPoints.addAll(pickupPoints);
                this.region = region;
                this.password = password;
                this.role = role;
                this.name = name;
                this.last_name = lastName;
                this.email = email;
        }

        public Set<Pvz> getPickupPoints(){
                return this.pickupPoints;
        }
        public Long getId(){
                return this.User_id;
        }
        @com.fasterxml.jackson.annotation.JsonIgnore
        public String getPassword() { return password; }

        @com.fasterxml.jackson.annotation.JsonIgnore
        public Regions getRegion() { return region; }

        public String getLogin() { return login; }
        public String getRole() { return role; }
        public String getName() { return name; }
        public String getLast_name() { return last_name; }
        public String getEmail() { return email; }
}
