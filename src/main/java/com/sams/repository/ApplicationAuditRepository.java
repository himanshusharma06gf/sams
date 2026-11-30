package com.sams.repository;

import com.sams.entity.ApplicationAudit;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface ApplicationAuditRepository extends JpaRepository<ApplicationAudit, Long> {
    List<ApplicationAudit> findByApplicationIdOrderByCreatedAtDesc(Long applicationId);
}
