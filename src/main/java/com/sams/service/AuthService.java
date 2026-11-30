package com.sams.service;

import com.sams.dto.AuthResponse;
import com.sams.dto.LoginRequest;
import com.sams.dto.RegisterRequest;
import com.sams.entity.Student;
import com.sams.entity.User;
import com.sams.exception.BadRequestException;
import com.sams.repository.StudentRepository;
import com.sams.repository.UserRepository;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;

@Service
public class AuthService {

    private final UserRepository userRepository;
    private final StudentRepository studentRepository;
    private final PasswordEncoder passwordEncoder;
    private final AuthenticationManager authenticationManager;

    public AuthService(UserRepository userRepository,
                       StudentRepository studentRepository,
                       PasswordEncoder passwordEncoder,
                       AuthenticationManager authenticationManager) {
        this.userRepository = userRepository;
        this.studentRepository = studentRepository;
        this.passwordEncoder = passwordEncoder;
        this.authenticationManager = authenticationManager;
    }

    @Transactional
    public AuthResponse register(RegisterRequest request) {
        if (userRepository.existsByEmail(request.getEmail().trim().toLowerCase())) {
            throw new BadRequestException("An account with this email already exists: " + request.getEmail());
        }

        // Create User Entity
        User user = new User();
        user.setEmail(request.getEmail().trim().toLowerCase());
        user.setPasswordHash(passwordEncoder.encode(request.getPassword()));
        user.setFullName(request.getFullName().trim());
        user.setPhone(request.getPhone().trim());
        user.setRole("ROLE_STUDENT");
        user.setActive(true);
        User savedUser = userRepository.save(user);

        // Pre-create Student profile record
        Student student = new Student();
        student.setUser(savedUser);
        student.setFullName(savedUser.getFullName());
        student.setDateOfBirth(LocalDate.of(2012, 1, 1));
        student.setGender("Unspecified");
        student.setAddress("Pending submission");
        student.setCity("Vadodara");
        student.setState("Gujarat");
        student.setPinCode("390001");
        studentRepository.save(student);

        return new AuthResponse(
                "SESSION_ACTIVE",
                savedUser.getEmail(),
                savedUser.getFullName(),
                savedUser.getRole(),
                savedUser.getId()
        );
    }

    public AuthResponse login(LoginRequest request) {
        Authentication auth = authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(request.getEmail().trim().toLowerCase(), request.getPassword())
        );

        SecurityContextHolder.getContext().setAuthentication(auth);

        User user = userRepository.findByEmail(request.getEmail().trim().toLowerCase())
                .orElseThrow(() -> new BadRequestException("User not found"));

        return new AuthResponse(
                "SESSION_ACTIVE",
                user.getEmail(),
                user.getFullName(),
                user.getRole(),
                user.getId()
        );
    }

    public User getCurrentAuthenticatedUser() {
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        if (authentication == null || !authentication.isAuthenticated() || "anonymousUser".equals(authentication.getPrincipal())) {
            throw new BadRequestException("No authenticated user in current session");
        }
        return userRepository.findByEmail(authentication.getName())
                .orElseThrow(() -> new BadRequestException("Authenticated user not found"));
    }
}
