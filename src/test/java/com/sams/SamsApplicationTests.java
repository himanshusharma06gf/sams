package com.sams;

import com.sams.dto.AdmissionApplicationRequest;
import com.sams.dto.StatusUpdateRequest;
import com.sams.entity.Application;
import com.sams.entity.School;
import com.sams.entity.Student;
import com.sams.entity.User;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;

import java.time.LocalDate;
import java.util.Arrays;

import static org.junit.jupiter.api.Assertions.*;

class SamsApplicationTests {

    private final PasswordEncoder passwordEncoder = new BCryptPasswordEncoder(12);

    @Test
    @DisplayName("Verify BCrypt Password Hashing and Salting")
    void testPasswordHashing() {
        String rawPassword = "Password@123";
        String encoded = passwordEncoder.encode(rawPassword);

        assertNotNull(encoded);
        assertTrue(encoded.startsWith("$2a$12$") || encoded.startsWith("$2a$10$") || encoded.startsWith("$2b$"));
        assertTrue(passwordEncoder.matches(rawPassword, encoded));
        assertFalse(passwordEncoder.matches("WrongPassword", encoded));
    }

    @Test
    @DisplayName("Verify Student & Application Entity Relationships")
    void testStudentApplicationModel() {
        User user = new User("parent@test.com", "hash", "Test Parent", "+919825000000", "ROLE_STUDENT");
        user.setId(10L);

        Student student = new Student();
        student.setId(100L);
        student.setUser(user);
        student.setFullName("Aarav Patel");
        student.setDateOfBirth(LocalDate.of(2012, 5, 20));
        student.setGender("Male");
        student.setCity("Vadodara");
        student.setState("Gujarat");
        student.setPinCode("390021");

        School school1 = new School();
        school1.setId(1L);
        school1.setName("Bright Future Academy");
        school1.setCity("Vadodara");

        School school2 = new School();
        school2.setId(2L);
        school2.setName("Oxford Public School");
        school2.setCity("Ahmedabad");

        Application app1 = new Application();
        app1.setApplicationNo("APP-2026-BRIGHT-00101");
        app1.setStudent(student);
        app1.setSchool(school1);
        app1.setClassApplyingFor("Class 6 to 10");
        app1.setStatus("PENDING");

        Application app2 = new Application();
        app2.setApplicationNo("APP-2026-OXFORD-00102");
        app2.setStudent(student);
        app2.setSchool(school2);
        app2.setClassApplyingFor("Class 6 to 10");
        app2.setStatus("PENDING");

        assertEquals(100L, app1.getStudent().getId());
        assertEquals("Bright Future Academy", app1.getSchool().getName());
        assertEquals("Oxford Public School", app2.getSchool().getName());
        assertNotEquals(app1.getApplicationNo(), app2.getApplicationNo());
        assertEquals("PENDING", app1.getStatus());
    }

    @Test
    @DisplayName("Verify Application Status Transitions and Remarks")
    void testStatusTransition() {
        Application app = new Application();
        app.setStatus("PENDING");
        app.setAdminRemarks("Initial online submission");

        StatusUpdateRequest updateReq = new StatusUpdateRequest("APPROVED", "Seat confirmed in Class 6 Section A");
        app.setStatus(updateReq.getStatus());
        app.setAdminRemarks(updateReq.getRemarks());

        assertEquals("APPROVED", app.getStatus());
        assertEquals("Seat confirmed in Class 6 Section A", app.getAdminRemarks());
    }

    @Test
    @DisplayName("Verify Multi-School Request Object Formulation")
    void testMultiSchoolRequest() {
        AdmissionApplicationRequest req = new AdmissionApplicationRequest();
        req.setFullName("Rohan Shah");
        req.setDateOfBirth(LocalDate.of(2013, 8, 12));
        req.setGender("Male");
        req.setCity("Vadodara");
        req.setSchoolIds(Arrays.asList(1L, 2L, 3L));

        assertNotNull(req.getSchoolIds());
        assertEquals(3, req.getSchoolIds().size());
        assertTrue(req.getSchoolIds().contains(1L));
        assertTrue(req.getSchoolIds().contains(2L));
        assertTrue(req.getSchoolIds().contains(3L));
    }
}
