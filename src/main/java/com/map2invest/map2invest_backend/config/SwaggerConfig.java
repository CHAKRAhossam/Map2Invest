package com.map2invest.map2invest_backend.config;



import org.springdoc.core.GroupedOpenApi;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration
public class SwaggerConfig {

    @Bean
    public GroupedOpenApi publicApi() {
        return GroupedOpenApi.builder()
                .group("public-api")
                .packagesToScan("com.map2invest.map2invest_backend") // Assure-toi de scanner tes packages pour que Swagger puisse trouver tes contrôleurs
                .build();
    }
}
