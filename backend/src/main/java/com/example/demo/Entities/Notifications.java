package com.example.demo.Entities;

import com.example.demo.Notifications.*;

import jakarta.persistence.*;

@Entity
@Table(name="Notifications")
public class Notifications{
        protected Notifications() {}


        @Id
        @GeneratedValue(strategy = GenerationType.IDENTITY)
        private Long notification_id;

        @Column(name = "recipient_id")
        private Long recipientId;

        @Column
        @Enumerated(EnumType.STRING)
        private NotificationsTypes type;

        @Enumerated(EnumType.STRING)
        private NotificationsLevel level;

        private Integer demoSequence;

        @Column
        private String title;

        @Column
        private String text;

        @Column
        private String occurred_at;

        @Column
        private String created_at;
        
        @Column
        private String read_at;

        @Column
        private String details;

        public Notifications(NotificationsTypes type, 
        String title,
        String text,
        String occured_at,
        String created_at,
        String read_at,
        String details){
                this.type = type;
                this.title = title;
                this.text = text;
                this.occurred_at = occured_at;
                this.created_at = created_at;
                this.read_at = read_at;
                this.details = details;
        }

        public void assignTo(User user) {
                this.recipientId = user.getId();
        }

        public void markDemo(int sequence, NotificationsLevel level) {
                this.demoSequence = sequence;
                this.level = level;
        }

        public void setRead(boolean read) {
                if (!read) {
                        this.read_at = null;
                } else if (this.read_at == null) {
                        this.read_at = java.time.Instant.now().toString();
                }
        }

        public Integer getDemoSequence() { return demoSequence; }
        public NotificationsLevel getLevel() { return level; }
        public Long getId() { return notification_id; }
        public NotificationsTypes getType() { return type; }
        public String getTitle() { return title; }
        public String getText() { return text; }
        public String getOccurred_at() { return occurred_at; }
        public String getCreated_at() { return created_at; }
        public String getRead_at() { return read_at; }
        public String getDetails() { return details; }
}
