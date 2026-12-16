package com.jobtrackr.repository;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import com.jobtrackr.model.AppUser;
import com.jobtrackr.model.JobApplication;
import com.jobtrackr.model.Status;

/** Every query is scoped to one owner, so users can never read each other's cards. */
public interface JobApplicationRepository extends JpaRepository<JobApplication, Long> {

    List<JobApplication> findByOwnerOrderByIdDesc(AppUser owner);

    List<JobApplication> findByOwnerAndStatusOrderByIdDesc(AppUser owner, Status status);

    Optional<JobApplication> findByIdAndOwner(Long id, AppUser owner);

    long countByOwner(AppUser owner);

    @Query("select j.status, count(j) from JobApplication j where j.owner = :owner group by j.status")
    List<Object[]> countByStatus(@Param("owner") AppUser owner);
}
