package com.sams.config;

import com.sams.entity.*;
import com.sams.repository.*;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.Arrays;

@Component
public class DataInitializer implements CommandLineRunner {

    private final UserRepository userRepository;
    private final StudentRepository studentRepository;
    private final ParentRepository parentRepository;
    private final SchoolRepository schoolRepository;
    private final ApplicationRepository applicationRepository;
    private final ApplicationAuditRepository auditRepository;
    private final PasswordEncoder passwordEncoder;

    public DataInitializer(UserRepository userRepository,
                           StudentRepository studentRepository,
                           ParentRepository parentRepository,
                           SchoolRepository schoolRepository,
                           ApplicationRepository applicationRepository,
                           ApplicationAuditRepository auditRepository,
                           PasswordEncoder passwordEncoder) {
        this.userRepository = userRepository;
        this.studentRepository = studentRepository;
        this.parentRepository = parentRepository;
        this.schoolRepository = schoolRepository;
        this.applicationRepository = applicationRepository;
        this.auditRepository = auditRepository;
        this.passwordEncoder = passwordEncoder;
    }

    @Override
    @Transactional
    public void run(String... args) {
        // 1. Seed Super Admin User if not exists
        if (!userRepository.existsByEmail("superadmin@sams.gov.in")) {
            User admin = new User(
                    "superadmin@sams.gov.in",
                    passwordEncoder.encode("Admin@12345"),
                    "Central Super Admin",
                    "+91 79 2630 1100",
                    "ROLE_SUPER_ADMIN"
            );
            userRepository.save(admin);
        }

        // 2. Seed Demo Student / Parent if not exists
        User studentUser;
        if (!userRepository.existsByEmail("parent@example.com")) {
            studentUser = new User(
                    "parent@example.com",
                    passwordEncoder.encode("Password@123"),
                    "Rajesh Patel",
                    "+91 98251 23456",
                    "ROLE_STUDENT"
            );
            studentUser = userRepository.save(studentUser);

            // Student profile
            Student student = new Student();
            student.setUser(studentUser);
            student.setFullName("Aarav Patel");
            student.setDateOfBirth(LocalDate.of(2012, 8, 15));
            student.setGender("Male");
            student.setAddress("14, Shivalik Residency, Near Gotri Lake");
            student.setCity("Vadodara");
            student.setState("Gujarat");
            student.setPinCode("390021");
            student.setPreviousSchool("St. Kabir Model School");
            student.setPreviousClass("Class 5");
            student.setPreviousPercentage("91.5%");
            student = studentRepository.save(student);

            // Parent profile
            Parent parent = new Parent();
            parent.setStudent(student);
            parent.setFatherName("Rajesh Patel");
            parent.setFatherOccupation("Software Architect");
            parent.setMotherName("Neeta Patel");
            parent.setMotherOccupation("Professor");
            parent.setGuardianName("Rajesh Patel");
            parent.setContactNumber("+91 98251 23456");
            parent.setEmail("parent@example.com");
            parentRepository.save(parent);
        } else {
            studentUser = userRepository.findByEmail("parent@example.com").orElse(null);
        }

        // 3. Seed 4 Sample Partner Schools
        if (schoolRepository.count() == 0) {
            School s1 = new School(
                    "Bright Future Academy",
                    "bright-future-academy",
                    "Vadodara",
                    "Vasna-Bhayli Road, Bhayli, Vadodara, Gujarat 391410",
                    "+91 98250 11223",
                    "admissions@brightfuture.edu.in",
                    "A premier CBSE institution fostering academic excellence, holistic personality development, modern robotics labs, and athletic sports infrastructure."
            );
            s1.setAdmissionInfo("Admissions open for Academic Session 2026-2027. Early bird applications reviewed within 7 days.");
            s1.setImageUrl("https://images.unsplash.com/photo-1580582932707-520aed937b7b?auto=format&fit=crop&w=800&q=80");
            s1.setRating(BigDecimal.valueOf(4.8));
            s1.setEstablishedYear(2008);
            for (String c : Arrays.asList("Nursery", "Kindergarten", "Class 1 to 5", "Class 6 to 10", "Class 11-12 (Science/Commerce)")) {
                s1.addClass(new SchoolClass(s1, c, 60));
            }
            School savedS1 = schoolRepository.save(s1);

            School s2 = new School(
                    "Green Valley School",
                    "green-valley-school",
                    "Vadodara",
                    "Alkapuri Main Avenue, Vadodara, Gujarat 390007",
                    "+91 98790 44556",
                    "info@greenvalleyschool.org",
                    "Ranked among top ICSE schools in Vadodara, offering an eco-friendly campus, language immersion, performing arts theatre, and digital smart classrooms."
            );
            s2.setAdmissionInfo("Limited seats available for Class 1 and Class 9. Merit-based scholarships awarded.");
            s2.setImageUrl("https://images.unsplash.com/photo-1562774053-701939374585?auto=format&fit=crop&w=800&q=80");
            s2.setRating(BigDecimal.valueOf(4.6));
            s2.setEstablishedYear(2012);
            for (String c : Arrays.asList("Class 1 to 5", "Class 6 to 10", "Class 11-12 (Arts/Commerce)")) {
                s2.addClass(new SchoolClass(s2, c, 60));
            }
            schoolRepository.save(s2);

            School s3 = new School(
                    "Oxford Public School",
                    "oxford-public-school",
                    "Ahmedabad",
                    "Near SG Highway, Bodakdev, Ahmedabad, Gujarat 380054",
                    "+91 79 2685 9900",
                    "contact@oxfordahmedabad.edu.in",
                    "State-of-the-art international curriculum, Cambridge and CBSE certified with Olympics-size swimming pool and STEM research incubator."
            );
            s3.setAdmissionInfo("Rolling admissions open for 2026-2027. Personal interaction scheduled post application.");
            s3.setImageUrl("https://images.unsplash.com/photo-1541829070764-84a7d30dd3f3?auto=format&fit=crop&w=800&q=80");
            s3.setRating(BigDecimal.valueOf(4.9));
            s3.setEstablishedYear(2004);
            for (String c : Arrays.asList("Nursery", "Kindergarten", "Class 1 to 5", "Class 6 to 10", "Class 11-12 (All Streams)")) {
                s3.addClass(new SchoolClass(s3, c, 60));
            }
            School savedS3 = schoolRepository.save(s3);

            School s4 = new School(
                    "Sunrise International School",
                    "sunrise-international-school",
                    "Ahmedabad",
                    "Science City Road, Sola, Ahmedabad, Gujarat 380060",
                    "+91 79 4001 7722",
                    "admissions@sunriseschool.org",
                    "Fostering global innovators through IB & CBSE pedagogy, foreign language electives, artificial intelligence clubs, and outdoor adventure camps."
            );
            s4.setAdmissionInfo("Entrance assessment dates published every Saturday. Siblings discount applicable.");
            s4.setImageUrl("https://images.unsplash.com/photo-1523050854058-8df90110c9f1?auto=format&fit=crop&w=800&q=80");
            s4.setRating(BigDecimal.valueOf(4.7));
            s4.setEstablishedYear(2015);
            for (String c : Arrays.asList("Class 1 to 5", "Class 6 to 10", "Class 11-12 (Science/Commerce)")) {
                s4.addClass(new SchoolClass(s4, c, 60));
            }
            schoolRepository.save(s4);

            // 4. Seed Initial Sample Applications
            if (studentUser != null) {
                Student st = studentRepository.findByUserId(studentUser.getId()).orElse(null);
                if (st != null && applicationRepository.count() == 0) {
                    Application app1 = new Application();
                    app1.setApplicationNo("APP-2026-BRIGHT-00101");
                    app1.setStudent(st);
                    app1.setSchool(savedS1);
                    app1.setClassApplyingFor("Class 6 to 10");
                    app1.setAcademicSession("2026-2027");
                    app1.setStatus("APPROVED");
                    app1.setAdminRemarks("Academic records verified. Seat allotted under Science Section B. Welcome kit dispatched.");
                    Application savedApp1 = applicationRepository.save(app1);

                    ApplicationAudit audit1 = new ApplicationAudit("superadmin@sams.gov.in", "PENDING", "APPROVED", "Academic records verified.");
                    audit1.setApplication(savedApp1);
                    auditRepository.save(audit1);

                    Application app2 = new Application();
                    app2.setApplicationNo("APP-2026-OXFORD-00102");
                    app2.setStudent(st);
                    app2.setSchool(savedS3);
                    app2.setClassApplyingFor("Class 6 to 10");
                    app2.setAcademicSession("2026-2027");
                    app2.setStatus("UNDER_REVIEW");
                    app2.setAdminRemarks("Documents under primary verification. Parent interaction scheduled for next Monday.");
                    Application savedApp2 = applicationRepository.save(app2);

                    ApplicationAudit audit2 = new ApplicationAudit("superadmin@sams.gov.in", "PENDING", "UNDER_REVIEW", "Primary verification initiated.");
                    audit2.setApplication(savedApp2);
                    auditRepository.save(audit2);
                }
            }
        }
    }
}
