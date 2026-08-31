package com.matchme;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;

@SpringBootApplication
public class MatchmeApplication {

	public static void main(String[] args) {
		for (String arg : args) {
			if ("-d".equals(arg)) {
				System.setProperty("matchme.devel", "true");
				System.out.println("Developer mode enabled via -d flag");
			}
		}
		SpringApplication.run(MatchmeApplication.class, args);
	}

}
