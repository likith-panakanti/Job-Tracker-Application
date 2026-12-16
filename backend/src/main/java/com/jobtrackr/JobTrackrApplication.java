package com.jobtrackr;

import java.time.LocalDate;

import org.springframework.boot.CommandLineRunner;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.context.annotation.Bean;
import org.springframework.security.crypto.password.PasswordEncoder;

import com.jobtrackr.model.AppUser;
import com.jobtrackr.model.JobApplication;
import com.jobtrackr.model.Status;
import com.jobtrackr.repository.AppUserRepository;
import com.jobtrackr.repository.JobApplicationRepository;

@SpringBootApplication
public class JobTrackrApplication {

    public static void main(String[] args) {
        SpringApplication.run(JobTrackrApplication.class, args);
    }

    public static final String DEMO_EMAIL = "demo@jobtrackr.dev";
    public static final String DEMO_PASSWORD = "demo1234";

    /** Creates a demo account with a few sample cards, so the live demo is not empty. */
    @Bean
    @ConditionalOnProperty(name = "app.demo.enabled", havingValue = "true")
    CommandLineRunner seed(AppUserRepository users, JobApplicationRepository repo, PasswordEncoder encoder) {
        return args -> {
            if (users.existsByEmailIgnoreCase(DEMO_EMAIL)) return;
            AppUser demo = users.save(new AppUser(DEMO_EMAIL, encoder.encode(DEMO_PASSWORD)));
            repo.save(sample(demo, "Acme Cloud", "Java Backend Developer", "Bengaluru", Status.WISHLIST, null));
            repo.save(sample(demo, "Northwind Labs", "Full Stack Engineer", "Hyderabad", Status.APPLIED, LocalDate.now().minusDays(3)));
            repo.save(sample(demo, "Globex", "Spring Boot Developer", "Pune", Status.INTERVIEW, LocalDate.now().minusDays(9)));
        };
    }

    private static JobApplication sample(AppUser owner, String company, String role, String location, Status status, LocalDate appliedOn) {
        JobApplication job = new JobApplication();
        job.setCompany(company);
        job.setRole(role);
        job.setLocation(location);
        job.setStatus(status);
        job.setAppliedOn(appliedOn);
        job.setOwner(owner);
        return job;
    }
}
