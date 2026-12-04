package com.luxwatch.luxwatch_backend;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;

@SpringBootApplication
public class LuxwatchBackendApplication {

	public static void main(String[] args) {
		SpringApplication.run(LuxwatchBackendApplication.class, args);

		System.out.print("**********************************APPLICATION STARTED SUCCESSFULLY *************************************");
	}
}