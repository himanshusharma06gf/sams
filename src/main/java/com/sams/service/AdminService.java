package com.sams.service;

import com.sams.dto.ApplicationResponse;
import com.sams.dto.DashboardStatsResponse;
import com.sams.dto.StatusUpdateRequest;
import com.sams.entity.Application;
import com.sams.entity.ApplicationAudit;
import com.sams.exception.BadRequestException;
import com.sams.exception.ResourceNotFoundException;
import com.sams.repository.ApplicationAuditRepository;
import com.sams.repository.ApplicationRepository;
import com.sams.repository.SchoolRepository;
import com.sams.repository.UserRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.io.ByteArrayInputStream;
import java.io.ByteArrayOutputStream;
import java.io.PrintWriter;
import java.nio.charset.StandardCharsets;
import java.time.format.DateTimeFormatter;
import java.util.List;
import java.util.stream.Collectors;

@Service
public class AdminService {

    private final ApplicationRepository applicationRepository;
    private final UserRepository userRepository;
    private final SchoolRepository schoolRepository;
    private final ApplicationAuditRepository auditRepository;
    private final ApplicationService applicationService;

    public AdminService(ApplicationRepository applicationRepository,
                        UserRepository userRepository,
                        SchoolRepository schoolRepository,
                        ApplicationAuditRepository auditRepository,
                        ApplicationService applicationService) {
        this.applicationRepository = applicationRepository;
        this.userRepository = userRepository;
        this.schoolRepository = schoolRepository;
        this.auditRepository = auditRepository;
        this.applicationService = applicationService;
    }

    public DashboardStatsResponse getDashboardStatistics() {
        long totalStudents = userRepository.countByRole("ROLE_STUDENT");
        long totalSchools = schoolRepository.countByActiveTrue();
        long totalApps = applicationRepository.count();
        long pending = applicationRepository.countByStatus("PENDING");
        long underReview = applicationRepository.countByStatus("UNDER_REVIEW");
        long approved = applicationRepository.countByStatus("APPROVED");
        long rejected = applicationRepository.countByStatus("REJECTED");

        return new DashboardStatsResponse(
                totalStudents,
                totalSchools,
                totalApps,
                pending,
                underReview,
                approved,
                rejected
        );
    }

    public List<ApplicationResponse> searchApplications(String query, Long schoolId, String city, String status) {
        String cleanQuery = (query != null && !query.isBlank()) ? query.trim() : null;
        String cleanCity = (city != null && !city.isBlank()) ? city.trim() : null;
        String cleanStatus = (status != null && !status.isBlank()) ? status.trim() : null;

        List<Application> apps = applicationRepository.searchApplications(cleanQuery, schoolId, cleanCity, cleanStatus);
        return apps.stream().map(applicationService::mapToResponse).collect(Collectors.toList());
    }

    @Transactional
    public ApplicationResponse updateApplicationStatus(String applicationNo, StatusUpdateRequest request, String adminUsername) {
        Application application = applicationRepository.findByApplicationNo(applicationNo)
                .orElseThrow(() -> new ResourceNotFoundException("Application not found: " + applicationNo));

        String oldStatus = application.getStatus();
        String newStatus = request.getStatus().trim().toUpperCase();

        if (!newStatus.equals("PENDING") && !newStatus.equals("UNDER_REVIEW") &&
            !newStatus.equals("APPROVED") && !newStatus.equals("REJECTED")) {
            throw new BadRequestException("Invalid status value: " + newStatus);
        }

        application.setStatus(newStatus);
        if (request.getRemarks() != null && !request.getRemarks().isBlank()) {
            application.setAdminRemarks(request.getRemarks().trim());
        }

        Application updatedApp = applicationRepository.save(application);

        // Record audit trail
        ApplicationAudit audit = new ApplicationAudit(
                adminUsername,
                oldStatus,
                newStatus,
                request.getRemarks()
        );
        audit.setApplication(updatedApp);
        auditRepository.save(audit);

        return applicationService.mapToResponse(updatedApp);
    }

    public ByteArrayInputStream exportApplicationsCsv() {
        List<Application> apps = applicationRepository.findAll();
        DateTimeFormatter dtf = DateTimeFormatter.ofPattern("yyyy-MM-dd HH:mm");

        ByteArrayOutputStream out = new ByteArrayOutputStream();
        try (PrintWriter writer = new PrintWriter(out, true, StandardCharsets.UTF_8)) {
            writer.println("Application ID,Student Name,Parent Name,Phone,Email,School Name,City,Class,Session,Status,Submission Date,Admin Remarks");

            for (Application a : apps) {
                String parentName = a.getStudent().getParent() != null ? a.getStudent().getParent().getFatherName() : "";
                String phone = a.getStudent().getParent() != null ? a.getStudent().getParent().getContactNumber() : "";
                String email = a.getStudent().getParent() != null ? a.getStudent().getParent().getEmail() : "";
                String remarks = a.getAdminRemarks() != null ? a.getAdminRemarks().replace("\"", "\"\"") : "";

                writer.printf("\"%s\",\"%s\",\"%s\",\"%s\",\"%s\",\"%s\",\"%s\",\"%s\",\"%s\",\"%s\",\"%s\",\"%s\"%n",
                        a.getApplicationNo(),
                        a.getStudent().getFullName(),
                        parentName,
                        phone,
                        email,
                        a.getSchool().getName(),
                        a.getSchool().getCity(),
                        a.getClassApplyingFor(),
                        a.getAcademicSession(),
                        a.getStatus(),
                        a.getSubmittedAt() != null ? a.getSubmittedAt().format(dtf) : "",
                        remarks
                );
            }
        }
        return new ByteArrayInputStream(out.toByteArray());
    }
}
