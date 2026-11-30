package com.sams.controller;

import com.sams.dto.ApiResponse;
import com.sams.dto.SchoolRequest;
import com.sams.entity.School;
import com.sams.service.SchoolService;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/schools")
public class SchoolController {

    private final SchoolService schoolService;

    public SchoolController(SchoolService schoolService) {
        this.schoolService = schoolService;
    }

    @GetMapping
    public ResponseEntity<ApiResponse<List<School>>> getAllActiveSchools() {
        List<School> schools = schoolService.getAllActiveSchools();
        return ResponseEntity.ok(ApiResponse.ok("Schools retrieved successfully", schools));
    }

    @GetMapping("/city/{city}")
    public ResponseEntity<ApiResponse<List<School>>> getSchoolsByCity(@PathVariable String city) {
        List<School> schools = schoolService.getSchoolsByCity(city);
        return ResponseEntity.ok(ApiResponse.ok("Schools in " + city + " retrieved", schools));
    }

    @GetMapping("/{id}")
    public ResponseEntity<ApiResponse<School>> getSchoolById(@PathVariable Long id) {
        School school = schoolService.getSchoolById(id);
        return ResponseEntity.ok(ApiResponse.ok("School details retrieved", school));
    }

    @PostMapping
    public ResponseEntity<ApiResponse<School>> createSchool(@Valid @RequestBody SchoolRequest request) {
        School created = schoolService.createSchool(request);
        return ResponseEntity.ok(ApiResponse.ok("School created successfully", created));
    }

    @PutMapping("/{id}")
    public ResponseEntity<ApiResponse<School>> updateSchool(@PathVariable Long id, @Valid @RequestBody SchoolRequest request) {
        School updated = schoolService.updateSchool(id, request);
        return ResponseEntity.ok(ApiResponse.ok("School updated successfully", updated));
    }

    @PatchMapping("/{id}/toggle-status")
    public ResponseEntity<ApiResponse<School>> toggleSchoolStatus(@PathVariable Long id) {
        School toggled = schoolService.toggleSchoolStatus(id);
        return ResponseEntity.ok(ApiResponse.ok("School active status updated", toggled));
    }
}
