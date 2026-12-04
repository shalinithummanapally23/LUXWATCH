package com.luxwatch.luxwatch_backend.config;

import io.swagger.v3.oas.models.ExternalDocumentation;
import io.swagger.v3.oas.models.OpenAPI;
import io.swagger.v3.oas.models.info.Contact;
import io.swagger.v3.oas.models.info.Info;
import io.swagger.v3.oas.models.info.License;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration
public class SwaggerConfig {

    @Bean
    public OpenAPI luxWatchOpenAPI() {

        return new OpenAPI()
                .info(new Info()
                        .title("LuxWatch E-Commerce Backend API")
                        .description("Spring Boot REST API for LuxWatch E-Commerce Application")
                        .version("1.0.0")
                        .contact(new Contact()
                                .name("Shalini")
                                .email("your-email@example.com"))
                        .license(new License()
                                .name("MIT License")))
                .externalDocs(new ExternalDocumentation()
                        .description("Project Documentation"));
    }
}