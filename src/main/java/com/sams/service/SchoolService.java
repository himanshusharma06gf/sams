package com.sams.service;

import com.sams.dto.SchoolRequest;
import com.sams.entity.School;
import com.sams.entity.SchoolClass;
import com.sams.exception.BadRequestException;
import com.sams.exception.ResourceNotFoundException;
import com.sams.repository.SchoolRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.List;

@Service
public class SchoolService {

    private final SchoolRepository schoolRepository;

    public SchoolService(SchoolRepository schoolRepository) {
        this.schoolRepository = schoolRepository;
    }

    public List<School> getAllActiveSchools() {
        return schoolRepository.findAllByActiveTrue();
    }

    public List<School> getSchoolsByCity(String city) {
        if (city == null || city.isBlank()) {
            return getAllActiveSchools();
        }
        return schoolRepository.findByCityIgnoreCaseAndActiveTrue(city.trim());
    }

    public School getSchoolById(Long id) {
        return schoolRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("School not found with id: " + id));
    }

    @Transactional
    public School createSchool(SchoolRequest request) {
        if (schoolRepository.existsByName(request.getName().trim())) {
            throw new BadRequestException("A school with this name already exists: " + request.getName());
        }

        School school = new School();
        school.setName(request.getName().trim());
        school.setSlug(request.getName().trim().toLowerCase().replaceAll("[^a-z0-9]+", "-"));
        school.setCity(request.getCity().trim());
        school.setAddress(request.getAddress().trim());
        school.setContactPhone(request.getContactPhone().trim());
        school.setContactEmail(request.getContactEmail().trim());
        school.setDescription(request.getDescription());
        school.setAdmissionInfo(request.getAdmissionInfo());
        school.setImageUrl(request.getImageUrl() != null && !request.getImageUrl().isBlank()
                ? request.getImageUrl()
                : "https://images.unsplash.com/photo-1580582932707-520aed937b7b?auto=format&fit=crop&w=800&q=80");
        school.setRating(BigDecimal.valueOf(4.7));
        school.setEstablishedYear(2015);
        school.setActive(true);

        if (request.getClasses() != null && !request.getClasses().isEmpty()) {
            for (String className : request.getClasses()) {
                SchoolClass sc = new SchoolClass(school, className, 60);
                school.addClass(sc);
            }
        }

        return schoolRepository.save(school);
    }

    @Transactional
    public School updateSchool(Long id, SchoolRequest request) {
        School school = getSchoolById(id);
        school.setName(request.getName().trim());
        school.setCity(request.getCity().trim());
        school.setAddress(request.getAddress().trim());
        school.setContactPhone(request.getContactPhone().trim());
        school.setContactEmail(request.getContactEmail().trim());
        school.setDescription(request.getDescription());
        school.setAdmissionInfo(request.getAdmissionInfo());
        if (request.getImageUrl() != null && !request.getImageUrl().isBlank()) {
            school.setImageUrl(request.getImageUrl());
        }
        return schoolRepository.save(school);
    }

    @Transactional
    public School toggleSchoolStatus(Long id) {
        School school = getSchoolById(id);
        school.setActive(!Boolean.TRUE.equals(school.getActive()));
        return schoolRepository.save(school);
    }
}
