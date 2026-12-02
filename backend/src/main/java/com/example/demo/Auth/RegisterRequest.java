package com.example.demo.Auth;

public class RegisterRequest {
        private String login;
        private String password;
        // Роль пользователя: оператор ПВЗ, супервайзер региона, операционный аналитик
        private String role;
        private String name;
        private String last_name;
        private String email;

        public RegisterRequest(String login, String password, String role, String name, String last_name, String email){
                this.login = login;
                this.password = password;
                this.role = role;
                this.name = name;
                this.last_name = last_name;
                this.email = email;
        }

}
