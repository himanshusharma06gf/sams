package com.sams.controller;

import com.sams.dto.AdmissionApplicationRequest;
import com.sams.dto.ApiResponse;
import com.sams.dto.ApplicationResponse;
import com.sams.service.ApplicationService;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/applications")
public class ApplicationController {

    private final ApplicationService applicationService;

    public ApplicationController(ApplicationService applicationService) {
        this.applicationService = applicationService;
    }

    @PostMapping("/submit")
    public ResponseEntity<ApiResponse<List<ApplicationResponse>>> submitApplications(
            @Valid @RequestBody AdmissionApplicationRequest request) {
        List<ApplicationResponse> responses = applicationService.submitCommonApplication(request);
        return ResponseEntity.ok(ApiResponse.ok(
                responses.size() + " applications successfully generated and submitted!", responses));
    }

    @GetMapping("/my")
    public ResponseEntity<ApiResponse<List<ApplicationResponse>>> getMyApplications() {
        List<ApplicationResponse> apps = applicationService.getMyApplications();
        return ResponseEntity.ok(ApiResponse.ok("My submitted applications retrieved", apps));
    }

    @GetMapping("/{applicationNo}")
    public ResponseEntity<ApiResponse<ApplicationResponse>> getApplicationByNo(@PathVariable String applicationNo) {
        ApplicationResponse app = applicationService.getApplicationByNo(applicationNo);
        return ResponseEntity.ok(ApiResponse.ok("Application details retrieved", app));
    }
}
