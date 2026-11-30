package com.sams.service;

import com.sams.dto.AdmissionApplicationRequest;
import com.sams.dto.ApplicationResponse;
import com.sams.entity.*;
import com.sams.exception.BadRequestException;
import com.sams.exception.DuplicateApplicationException;
import com.sams.exception.ResourceNotFoundException;
import com.sams.repository.*;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.ArrayList;
import java.util.List;
import java.util.Random;
import java.util.stream.Collectors;

@Service
public class ApplicationService {

    private final ApplicationRepository applicationRepository;
    private final StudentRepository studentRepository;
    private final ParentRepository parentRepository;
    private final SchoolRepository schoolRepository;
    private final ApplicationAuditRepository auditRepository;
    private final AuthService authService;
    private final Random random = new Random();

    public ApplicationService(ApplicationRepository applicationRepository,
                              StudentRepository studentRepository,
                              ParentRepository parentRepository,
                              SchoolRepository schoolRepository,
                              ApplicationAuditRepository auditRepository,
                              AuthService authService) {
        this.applicationRepository = applicationRepository;
        this.studentRepository = studentRepository;
        this.parentRepository = parentRepository;
        this.schoolRepository = schoolRepository;
        this.auditRepository = auditRepository;
        this.authService = authService;
    }

    @Transactional
    public List<ApplicationResponse> submitCommonApplication(AdmissionApplicationRequest request) {
        User currentUser = authService.getCurrentAuthenticatedUser();

        // 1. Save or Update Student Profile (Student fills information once!)
        Student student = studentRepository.findByUserId(currentUser.getId())
                .orElseGet(() -> {
                    Student s = new Student();
                    s.setUser(currentUser);
                    return s;
                });

        student.setFullName(request.getFullName().trim());
        student.setDateOfBirth(request.getDateOfBirth());
        student.setGender(request.getGender().trim());
        student.setAddress(request.getAddress().trim());
        student.setCity(request.getCity().trim());
        student.setState(request.getState().trim());
        student.setPinCode(request.getPinCode().trim());
        student.setPreviousSchool(request.getPreviousSchool());
        student.setPreviousClass(request.getPreviousClass());
        student.setPreviousPercentage(request.getPreviousPercentage());
        Student savedStudent = studentRepository.save(student);

        // 2. Save or Update Parent / Guardian Info
        Parent parent = parentRepository.findByStudentId(savedStudent.getId())
                .orElseGet(() -> {
                    Parent p = new Parent();
                    p.setStudent(savedStudent);
                    return p;
                });

        parent.setFatherName(request.getFatherName().trim());
        parent.setFatherOccupation(request.getFatherOccupation());
        parent.setMotherName(request.getMotherName().trim());
        parent.setMotherOccupation(request.getMotherOccupation());
        parent.setGuardianName(request.getGuardianName());
        parent.setContactNumber(request.getParentPhone().trim());
        parent.setEmail(request.getParentEmail().trim());
        parentRepository.save(parent);

        // 3. Process submissions for EACH selected school
        List<Application> generatedApplications = new ArrayList<>();
        String session = request.getAcademicSession() != null ? request.getAcademicSession() : "2026-2027";

        for (Long schoolId : request.getSchoolIds()) {
            School school = schoolRepository.findById(schoolId)
                    .orElseThrow(() -> new ResourceNotFoundException("School not found with id: " + schoolId));

            if (!Boolean.TRUE.equals(school.getActive())) {
                throw new BadRequestException("School is not currently accepting admissions: " + school.getName());
            }

            // Check duplicate submission constraint
            if (applicationRepository.existsByStudentIdAndSchoolIdAndAcademicSession(savedStudent.getId(), schoolId, session)) {
                throw new DuplicateApplicationException("You have already submitted an application to " + school.getName() + " for session " + session);
            }

            // Generate unique human-readable Application ID (e.g. APP-2026-BRIGHT-10842)
            String schoolPrefix = school.getName().split(" ")[0].replaceAll("[^a-zA-Z]", "").toUpperCase();
            if (schoolPrefix.length() > 6) {
                schoolPrefix = schoolPrefix.substring(0, 6);
            }
            int randomSuffix = 10000 + random.nextInt(90000);
            String applicationNo = "APP-2026-" + schoolPrefix + "-" + randomSuffix;

            Application application = new Application();
            application.setApplicationNo(applicationNo);
            application.setStudent(savedStudent);
            application.setSchool(school);
            application.setClassApplyingFor(request.getClassApplyingFor().trim());
            application.setAcademicSession(session);
            application.setStatus("PENDING");
            application.setAdminRemarks("Application received via Central Portal. Pending scrutiny.");

            Application savedApp = applicationRepository.save(application);

            // Create initial audit trail entry
            ApplicationAudit audit = new ApplicationAudit(
                    currentUser.getEmail(),
                    null,
                    "PENDING",
                    "Application submitted online by parent/student."
            );
            audit.setApplication(savedApp);
            auditRepository.save(audit);

            generatedApplications.add(savedApp);
        }

        return generatedApplications.stream().map(this::mapToResponse).collect(Collectors.toList());
    }

    public List<ApplicationResponse> getMyApplications() {
        User currentUser = authService.getCurrentAuthenticatedUser();
        List<Application> apps = applicationRepository.findByStudentUserIdOrderBySubmittedAtDesc(currentUser.getId());
        return apps.stream().map(this::mapToResponse).collect(Collectors.toList());
    }

    public ApplicationResponse getApplicationByNo(String applicationNo) {
        Application app = applicationRepository.findByApplicationNo(applicationNo)
                .orElseThrow(() -> new ResourceNotFoundException("Application not found with number: " + applicationNo));
        return mapToResponse(app);
    }

    public ApplicationResponse mapToResponse(Application app) {
        ApplicationResponse dto = new ApplicationResponse();
        dto.setId(app.getId());
        dto.setApplicationNo(app.getApplicationNo());
        dto.setStudentId(app.getStudent().getId());
        dto.setStudentName(app.getStudent().getFullName());

        Parent p = app.getStudent().getParent();
        if (p != null) {
            dto.setParentName(p.getFatherName());
            dto.setParentPhone(p.getContactNumber());
            dto.setParentEmail(p.getEmail());
        }

        dto.setSchoolId(app.getSchool().getId());
        dto.setSchoolName(app.getSchool().getName());
        dto.setSchoolCity(app.getSchool().getCity());
        dto.setClassApplyingFor(app.getClassApplyingFor());
        dto.setAcademicSession(app.getAcademicSession());
        dto.setStatus(app.getStatus());
        dto.setAdminRemarks(app.getAdminRemarks());
        dto.setSubmittedAt(app.getSubmittedAt());
        dto.setUpdatedAt(app.getUpdatedAt());

        if (app.getDocuments() != null) {
            dto.setDocuments(app.getDocuments().stream().map(d -> new ApplicationResponse.DocumentDto(
                    d.getId(),
                    d.getDocumentType(),
                    d.getOriginalFileName(),
                    "/uploads/" + d.getStoredFileName(),
                    d.getFileSize()
            )).collect(Collectors.toList()));
        }

        return dto;
    }
}
