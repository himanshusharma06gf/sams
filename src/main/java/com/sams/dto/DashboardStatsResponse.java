package com.sams.dto;

public class DashboardStatsResponse {
    private long totalStudents;
    private long totalSchools;
    private long totalApplications;
    private long pendingApplications;
    private long underReviewApplications;
    private long approvedApplications;
    private long rejectedApplications;

    public DashboardStatsResponse() {
    }

    public DashboardStatsResponse(long totalStudents, long totalSchools, long totalApplications, long pendingApplications, long underReviewApplications, long approvedApplications, long rejectedApplications) {
        this.totalStudents = totalStudents;
        this.totalSchools = totalSchools;
        this.totalApplications = totalApplications;
        this.pendingApplications = pendingApplications;
        this.underReviewApplications = underReviewApplications;
        this.approvedApplications = approvedApplications;
        this.rejectedApplications = rejectedApplications;
    }

    public long getTotalStudents() {
        return totalStudents;
    }

    public void setTotalStudents(long totalStudents) {
        this.totalStudents = totalStudents;
    }

    public long getTotalSchools() {
        return totalSchools;
    }

    public void setTotalSchools(long totalSchools) {
        this.totalSchools = totalSchools;
    }

    public long getTotalApplications() {
        return totalApplications;
    }

    public void setTotalApplications(long totalApplications) {
        this.totalApplications = totalApplications;
    }

    public long getPendingApplications() {
        return pendingApplications;
    }

    public void setPendingApplications(long pendingApplications) {
        this.pendingApplications = pendingApplications;
    }

    public long getUnderReviewApplications() {
        return underReviewApplications;
    }

    public void setUnderReviewApplications(long underReviewApplications) {
        this.underReviewApplications = underReviewApplications;
    }

    public long getApprovedApplications() {
        return approvedApplications;
    }

    public void setApprovedApplications(long approvedApplications) {
        this.approvedApplications = approvedApplications;
    }

    public long getRejectedApplications() {
        return rejectedApplications;
    }

    public void setRejectedApplications(long rejectedApplications) {
        this.rejectedApplications = rejectedApplications;
    }
}
