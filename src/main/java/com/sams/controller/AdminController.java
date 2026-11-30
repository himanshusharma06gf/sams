package com.sams.controller;

import com.sams.dto.ApiResponse;
import com.sams.dto.ApplicationResponse;
import com.sams.dto.DashboardStatsResponse;
import com.sams.dto.StatusUpdateRequest;
import com.sams.service.AdminService;
import jakarta.validation.Valid;
import org.springframework.core.io.InputStreamResource;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;

import java.io.ByteArrayInputStream;
import java.time.LocalDate;
import java.util.List;

@RestController
@RequestMapping("/api/admin")
public class AdminController {

    private final AdminService adminService;

    public AdminController(AdminService adminService) {
        this.adminService = adminService;
    }

    @GetMapping("/dashboard/stats")
    public ResponseEntity<ApiResponse<DashboardStatsResponse>> getDashboardStats() {
        DashboardStatsResponse stats = adminService.getDashboardStatistics();
        return ResponseEntity.ok(ApiResponse.ok("Dashboard statistics retrieved", stats));
    }

    @GetMapping("/applications")
    public ResponseEntity<ApiResponse<List<ApplicationResponse>>> searchApplications(
            @RequestParam(required = false) String query,
            @RequestParam(required = false) Long schoolId,
            @RequestParam(required = false) String city,
            @RequestParam(required = false) String status) {
        List<ApplicationResponse> apps = adminService.searchApplications(query, schoolId, city, status);
        return ResponseEntity.ok(ApiResponse.ok("Applications retrieved", apps));
    }

    @PutMapping("/applications/{applicationNo}/status")
    public ResponseEntity<ApiResponse<ApplicationResponse>> updateApplicationStatus(
            @PathVariable String applicationNo,
            @Valid @RequestBody StatusUpdateRequest request,
            @AuthenticationPrincipal UserDetails userDetails) {
        String adminUsername = userDetails != null ? userDetails.getUsername() : "CentralSuperAdmin";
        ApplicationResponse updated = adminService.updateApplicationStatus(applicationNo, request, adminUsername);
        return ResponseEntity.ok(ApiResponse.ok("Application status updated to " + updated.getStatus(), updated));
    }

    @GetMapping("/applications/export-csv")
    public ResponseEntity<InputStreamResource> exportApplicationsCsv() {
        ByteArrayInputStream in = adminService.exportApplicationsCsv();
        HttpHeaders headers = new HttpHeaders();
        String filename = "sams_applications_report_" + LocalDate.now() + ".csv";
        headers.add("Content-Disposition", "attachment; filename=" + filename);

        return ResponseEntity.ok()
                .headers(headers)
                .contentType(MediaType.parseMediaType("text/csv"))
                .body(new InputStreamResource(in));
    }
}
