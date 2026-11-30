package com.sams.repository;

import com.sams.entity.Application;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface ApplicationRepository extends JpaRepository<Application, Long> {

    Optional<Application> findByApplicationNo(String applicationNo);

    List<Application> findByStudentIdOrderBySubmittedAtDesc(Long studentId);

    List<Application> findByStudentUserIdOrderBySubmittedAtDesc(Long userId);

    boolean existsByStudentIdAndSchoolIdAndAcademicSession(Long studentId, Long schoolId, String academicSession);

    long countByStatus(String status);

    @Query("SELECT a FROM Application a " +
           "JOIN FETCH a.school s " +
           "JOIN FETCH a.student st " +
           "WHERE (:query IS NULL OR LOWER(a.applicationNo) LIKE LOWER(CONCAT('%', :query, '%')) " +
           "   OR LOWER(st.fullName) LIKE LOWER(CONCAT('%', :query, '%')) " +
           "   OR LOWER(s.name) LIKE LOWER(CONCAT('%', :query, '%'))) " +
           "AND (:schoolId IS NULL OR s.id = :schoolId) " +
           "AND (:city IS NULL OR LOWER(s.city) = LOWER(:city)) " +
           "AND (:status IS NULL OR a.status = :status) " +
           "ORDER BY a.submittedAt DESC")
    List<Application> searchApplications(
            @Param("query") String query,
            @Param("schoolId") Long schoolId,
            @Param("city") String city,
            @Param("status") String status);
}
