package com.luxwatch.luxwatch_backend;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;

import java.net.URI;

@SpringBootApplication
public class LuxwatchBackendApplication {

	public static void main(String[] args) {
		configureRenderDatabaseUrl();
		SpringApplication.run(LuxwatchBackendApplication.class, args);
		System.out.print("**********************************APPLICATION STARTED SUCCESSFULLY *************************************");
	}

	private static void configureRenderDatabaseUrl() {
		String databaseUrl = System.getenv("DATABASE_URL");
		if (databaseUrl == null || databaseUrl.isBlank()) {
			return;
		}
		if (databaseUrl.startsWith("postgres://") || databaseUrl.startsWith("postgresql://")) {
			try {
				URI uri = new URI(databaseUrl);
				String userInfo = uri.getUserInfo();
				if (userInfo != null && userInfo.contains(":")) {
					String[] parts = userInfo.split(":", 2);
					System.setProperty("spring.datasource.username", parts[0]);
					System.setProperty("spring.datasource.password", parts[1]);
				}
				int port = uri.getPort() > 0 ? uri.getPort() : 5432;
				String jdbcUrl = "jdbc:postgresql://" + uri.getHost() + ":" + port + uri.getPath() + "?sslmode=prefer";
				System.setProperty("spring.datasource.url", jdbcUrl);
			} catch (Exception ignored) {
				// Fall back to standard spring.datasource.* properties
			}
		}
	}
}
