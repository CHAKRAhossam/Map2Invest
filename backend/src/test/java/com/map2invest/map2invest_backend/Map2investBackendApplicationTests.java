package com.map2invest.map2invest_backend;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.context.ApplicationContext;
import org.springframework.test.context.ActiveProfiles;

import static org.junit.jupiter.api.Assertions.assertNotNull;

@SpringBootTest
@ActiveProfiles("test")  // Use test profile to avoid interacting with production data
public class Map2investBackendApplicationTests {

	@Autowired
	private ApplicationContext applicationContext;

	@Test
	void contextLoads() {
		// This test verifies that the Spring context loads successfully
		assertNotNull(applicationContext, "Application context should not be null");
	}

	@Test
	void userControllerIsAvailable() {
		assertNotNull(applicationContext.getBean("userController"),
				"UserController should be available in the application context");
	}

	@Test
	void userServiceIsAvailable() {
		assertNotNull(applicationContext.getBean("userService"),
				"UserService should be available in the application context");
	}

	@Test
	void userRepositoryIsAvailable() {
		assertNotNull(applicationContext.getBean("userRepository"),
				"UserRepository should be available in the application context");
	}
}