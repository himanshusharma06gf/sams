/**
 * Multi-School Admission Management System (SAMS)
 * Student Portal & Multi-Step Admission Application Engine
 */

document.addEventListener('DOMContentLoaded', () => {
  // Check if we are on the Application Form Page
  const applyForm = document.getElementById('admissionForm');
  if (applyForm) {
    initAdmissionWizard();
  }

  // Check if we are on the Student Dashboard
  const studentDashboard = document.getElementById('studentDashboardContainer');
  if (studentDashboard) {
    initStudentDashboard();
  }
});

/**
 * Multi-Step Admission Form Wizard
 */
function initAdmissionWizard() {
  let currentStep = 1;
  const totalSteps = 6;
  const form = document.getElementById('admissionForm');
  const prevBtn = document.getElementById('btnPrevStep');
  const nextBtn = document.getElementById('btnNextStep');
  const submitBtn = document.getElementById('btnSubmitApplication');

  // Load selected schools for Step 4
  renderSchoolCheckboxes();

  // Step transition
  function showStep(step) {
    document.querySelectorAll('.wizard-step').forEach(el => el.classList.remove('active'));
    document.querySelectorAll('.stepper-item').forEach((item, index) => {
      const stepNum = index + 1;
      item.classList.remove('active', 'completed');
      if (stepNum === step) {
        item.classList.add('active');
      } else if (stepNum < step) {
        item.classList.add('completed');
      }
    });

    const activeEl = document.getElementById(`step-${step}`);
    if (activeEl) activeEl.classList.add('active');

    // Button states
    if (prevBtn) prevBtn.style.display = step === 1 ? 'none' : 'inline-block';
    if (nextBtn) nextBtn.style.display = step === totalSteps ? 'none' : 'inline-block';
    if (submitBtn) submitBtn.style.display = step === totalSteps ? 'inline-block' : 'none';

    // Build review summary if moving to step 6
    if (step === totalSteps) {
      populateReviewSummary();
    }

    window.scrollTo({ top: 100, behavior: 'smooth' });
  }

  function validateStep(step) {
    const stepEl = document.getElementById(`step-${step}`);
    if (!stepEl) return true;

    const requiredInputs = stepEl.querySelectorAll('input[required], select[required], textarea[required]');
    let isValid = true;

    requiredInputs.forEach(input => {
      if (!input.value.trim()) {
        input.classList.add('is-invalid');
        isValid = false;
      } else {
        input.classList.remove('is-invalid');
      }
    });

    if (step === 4) {
      // Validate at least one school is selected
      const selected = document.querySelectorAll('input[name="selectedSchools"]:checked');
      const errEl = document.getElementById('schoolSelectionError');
      if (selected.length === 0) {
        if (errEl) errEl.style.display = 'block';
        isValid = false;
      } else {
        if (errEl) errEl.style.display = 'none';
      }
    }

    if (!isValid) {
      SAMS_API.showToast('Please complete all required fields correctly.', 'warning');
    }
    return isValid;
  }

  if (nextBtn) {
    nextBtn.addEventListener('click', () => {
      if (validateStep(currentStep)) {
        if (currentStep < totalSteps) {
          currentStep++;
          showStep(currentStep);
        }
      }
    });
  }

  if (prevBtn) {
    prevBtn.addEventListener('click', () => {
      if (currentStep > 1) {
        currentStep--;
        showStep(currentStep);
      }
    });
  }

  // Auto-fill Test Data for rapid evaluation / testing
  window.fillSampleStudentData = () => {
    document.getElementById('studentName').value = 'Rohan Shah';
    document.getElementById('dob').value = '2012-08-15';
    document.getElementById('gender').value = 'Male';
    document.getElementById('address').value = '14, Shivalik Residency, Near Gotri Lake';
    document.getElementById('city').value = 'Vadodara';
    document.getElementById('state').value = 'Gujarat';
    document.getElementById('pincode').value = '390021';

    document.getElementById('fatherName').value = 'Mahesh Shah';
    document.getElementById('fatherOccupation').value = 'Software Architect';
    document.getElementById('motherName').value = 'Neeta Shah';
    document.getElementById('motherOccupation').value = 'Professor';
    document.getElementById('guardianName').value = 'Mahesh Shah';
    document.getElementById('parentPhone').value = '+91 98255 44332';
    document.getElementById('parentEmail').value = 'mahesh.shah@example.com';

    document.getElementById('prevSchool').value = 'St. Kabir Model School';
    document.getElementById('prevClass').value = 'Class 5';
    document.getElementById('prevPercentage').value = '91.5%';
    document.getElementById('classApplying').value = 'Class 6 to 10';

    // Auto-select first two schools
    const checkboxes = document.querySelectorAll('input[name="selectedSchools"]');
    if (checkboxes.length >= 2) {
      checkboxes[0].checked = true;
      checkboxes[1].checked = true;
    }

    SAMS_API.showToast('Sample student data prefilled for testing!', 'success');
  };

  // Render School Selection checkboxes with search
  function renderSchoolCheckboxes() {
    const container = document.getElementById('wizardSchoolCards');
    if (!container) return;
    const schools = SAMS_API.getSchools();
    const preselected = SAMS_API.getSelectedSchools();

    container.innerHTML = schools.map(s => {
      const isChecked = preselected.includes(s.id);
      return `
        <div class="col-md-6 mb-3">
          <label class="card card-sams h-100 p-3 d-flex flex-row align-items-center gap-3 cursor-pointer" style="cursor: pointer;">
            <input type="checkbox" name="selectedSchools" value="${s.id}" class="form-check-input mt-0" ${isChecked ? 'checked' : ''} style="width: 22px; height: 22px;">
            <div style="flex-grow: 1;">
              <h6 class="mb-1 text-navy fw-bold">${s.name}</h6>
              <div class="small text-muted mb-1">📍 ${s.city} • <span class="badge bg-light text-dark border">${s.rating} ★</span></div>
              <div class="small text-secondary text-truncate" style="max-width: 300px;">${s.description}</div>
            </div>
          </label>
        </div>
      `;
    }).join('');
  }

  // Populate Review Summary
  function populateReviewSummary() {
    const summaryContainer = document.getElementById('reviewSummaryContent');
    if (!summaryContainer) return;

    const studentName = document.getElementById('studentName')?.value || 'N/A';
    const dob = document.getElementById('dob')?.value || 'N/A';
    const gender = document.getElementById('gender')?.value || 'N/A';
    const city = document.getElementById('city')?.value || 'N/A';
    const classApplying = document.getElementById('classApplying')?.value || 'N/A';
    const fatherName = document.getElementById('fatherName')?.value || 'N/A';
    const parentPhone = document.getElementById('parentPhone')?.value || 'N/A';
    const parentEmail = document.getElementById('parentEmail')?.value || 'N/A';
    const prevSchool = document.getElementById('prevSchool')?.value || 'N/A';
    const prevPercentage = document.getElementById('prevPercentage')?.value || 'N/A';

    const selectedSchools = [];
    document.querySelectorAll('input[name="selectedSchools"]:checked').forEach(cb => {
      const s = SAMS_API.getSchools().find(sch => sch.id === Number(cb.value));
      if (s) selectedSchools.push(s);
    });

    summaryContainer.innerHTML = `
      <div class="row g-4">
        <div class="col-md-6">
          <div class="card p-3 border-0 bg-light">
            <h6 class="text-navy fw-bold border-bottom pb-2">Student & Academic Profile</h6>
            <p class="mb-1"><strong>Full Name:</strong> ${studentName}</p>
            <p class="mb-1"><strong>DOB & Gender:</strong> ${dob} (${gender})</p>
            <p class="mb-1"><strong>City:</strong> ${city}</p>
            <p class="mb-1"><strong>Class Applying For:</strong> <span class="badge bg-primary">${classApplying}</span></p>
            <p class="mb-1"><strong>Previous School:</strong> ${prevSchool} (${prevPercentage})</p>
          </div>
        </div>
        <div class="col-md-6">
          <div class="card p-3 border-0 bg-light">
            <h6 class="text-navy fw-bold border-bottom pb-2">Parent / Guardian Information</h6>
            <p class="mb-1"><strong>Primary Guardian:</strong> ${fatherName}</p>
            <p class="mb-1"><strong>Contact Phone:</strong> ${parentPhone}</p>
            <p class="mb-1"><strong>Email:</strong> ${parentEmail}</p>
            <p class="mb-1"><strong>Academic Session:</strong> 2026-2027</p>
          </div>
        </div>
        <div class="col-12">
          <div class="card p-3 border-primary">
            <h6 class="text-navy fw-bold mb-2">Target Schools for Submission (${selectedSchools.length} Selected):</h6>
            <p class="small text-muted mb-3">A separate, independent application with its own unique tracking ID will be generated for each school below:</p>
            <div class="row g-2">
              ${selectedSchools.map(s => `
                <div class="col-md-6">
                  <div class="p-2 border rounded bg-white d-flex align-items-center justify-content-between">
                    <div>
                      <strong>${s.name}</strong>
                      <div class="small text-muted">📍 ${s.city}</div>
                    </div>
                    <span class="badge bg-success">Ready to submit</span>
                  </div>
                </div>
              `).join('')}
            </div>
          </div>
        </div>
      </div>
    `;
  }

  // Handle Form Submission
  if (submitBtn) {
    submitBtn.addEventListener('click', (e) => {
      e.preventDefault();
      if (!validateStep(currentStep)) return;

      const studentName = document.getElementById('studentName').value;
      const fatherName = document.getElementById('fatherName').value;
      const parentPhone = document.getElementById('parentPhone').value;
      const classApplying = document.getElementById('classApplying').value;

      const selectedSchoolCheckboxes = document.querySelectorAll('input[name="selectedSchools"]:checked');
      const selectedSchoolIds = Array.from(selectedSchoolCheckboxes).map(cb => Number(cb.value));

      if (selectedSchoolIds.length === 0) {
        SAMS_API.showToast('Please select at least one school.', 'error');
        return;
      }

      // Generate separate applications for each school
      const currentApps = SAMS_API.getApplications();
      const newApps = [];
      const timestamp = new Date().toISOString();

      selectedSchoolIds.forEach((schoolId, idx) => {
        const school = SAMS_API.getSchools().find(s => s.id === schoolId);
        const prefix = school ? school.name.split(' ')[0].toUpperCase() : 'SCH';
        const randomNum = Math.floor(1000 + Math.random() * 9000);
        const appNo = `APP-2026-${prefix}-${randomNum}`;

        const newApp = {
          id: Date.now() + idx,
          applicationNo: appNo,
          studentId: 99,
          studentName: studentName,
          parentName: fatherName,
          parentPhone: parentPhone,
          schoolId: schoolId,
          schoolName: school ? school.name : 'Unknown School',
          schoolCity: school ? school.city : 'Gujarat',
          classApplyingFor: classApplying,
          academicSession: '2026-2027',
          status: 'PENDING',
          submittedAt: timestamp,
          updatedAt: timestamp,
          adminRemarks: 'Application successfully received online. Pending initial scrutiny.',
          documents: [
            { type: 'BIRTH_CERTIFICATE', name: 'student_birth_certificate.pdf', size: '1.4 MB' },
            { type: 'PREVIOUS_MARKSHEET', name: 'previous_academic_report.pdf', size: '2.1 MB' }
          ]
        };

        newApps.push(newApp);
        currentApps.unshift(newApp);
      });

      // Save applications
      SAMS_API.saveApplications(currentApps);
      SAMS_API.clearSelectedSchools();

      SAMS_API.showToast(`Congratulations! ${newApps.length} applications submitted successfully!`, 'success');
      setTimeout(() => {
        window.location.href = 'student-dashboard.html';
      }, 1200);
    });
  }

  // Initialize first step
  showStep(1);
}

/**
 * Student Dashboard Application History
 */
function initStudentDashboard() {
  const tableBody = document.getElementById('studentApplicationsTableBody');
  const emptyState = document.getElementById('studentEmptyState');
  const user = SAMS_API.getCurrentUser() || { fullName: 'Aarav Patel', email: 'parent@example.com' };

  // Set user greetings
  const userNameEl = document.getElementById('studentUserName');
  if (userNameEl) userNameEl.textContent = user.fullName || 'Student / Parent';

  const applications = SAMS_API.getApplications();

  // Status badge helper
  function getStatusBadge(status) {
    switch (status) {
      case 'APPROVED':
        return `<span class="badge-status badge-approved">✓ Approved</span>`;
      case 'UNDER_REVIEW':
        return `<span class="badge-status badge-review">⟳ Under Review</span>`;
      case 'REJECTED':
        return `<span class="badge-status badge-rejected">✕ Rejected</span>`;
      default:
        return `<span class="badge-status badge-pending">⏳ Pending</span>`;
    }
  }

  if (applications.length === 0) {
    if (tableBody) tableBody.innerHTML = '';
    if (emptyState) emptyState.style.display = 'block';
    return;
  }

  if (emptyState) emptyState.style.display = 'none';

  if (tableBody) {
    tableBody.innerHTML = applications.map(app => `
      <tr>
        <td>
          <span class="fw-bold text-navy">${app.applicationNo}</span>
          <div class="small text-muted">${new Date(app.submittedAt).toLocaleDateString()}</div>
        </td>
        <td>
          <strong>${app.schoolName}</strong>
          <div class="small text-muted">📍 ${app.schoolCity}</div>
        </td>
        <td><span class="badge bg-light text-dark border">${app.classApplyingFor}</span></td>
        <td>${app.academicSession}</td>
        <td>${getStatusBadge(app.status)}</td>
        <td>
          <div class="d-flex gap-1">
            <button class="btn btn-sm btn-outline-navy" onclick="viewStudentApplicationDetails('${app.applicationNo}')">
              Details
            </button>
            <a href="receipt.html?appNo=${app.applicationNo}" class="btn btn-sm btn-outline-success" title="Print Official Slip">
              <i class="bi bi-printer"></i> Slip
            </a>
          </div>
        </td>
      </tr>
    `).join('');
  }

  // Application detail modal
  window.viewStudentApplicationDetails = (appNo) => {
    const app = SAMS_API.getApplications().find(a => a.applicationNo === appNo);
    if (!app) return;

    const modalTitle = document.getElementById('studentAppModalTitle');
    const modalBody = document.getElementById('studentAppModalBody');
    if (!modalTitle || !modalBody) return;

    modalTitle.textContent = `Application: ${app.applicationNo}`;
    modalBody.innerHTML = `
      <div class="d-flex justify-content-between align-items-center mb-3 p-3 rounded" style="background-color: var(--subtle-blue);">
        <div>
          <h5 class="mb-0 text-navy">${app.schoolName}</h5>
          <small class="text-muted">Target Class: ${app.classApplyingFor} | Session: ${app.academicSession}</small>
        </div>
        <div>${getStatusBadge(app.status)}</div>
      </div>
      <div class="row g-3 mb-3">
        <div class="col-sm-6">
          <small class="text-muted d-block">Student Name</small>
          <strong>${app.studentName}</strong>
        </div>
        <div class="col-sm-6">
          <small class="text-muted d-block">Parent Contact</small>
          <strong>${app.parentName} (${app.parentPhone})</strong>
        </div>
        <div class="col-sm-6">
          <small class="text-muted d-block">Submission Date</small>
          <div>${new Date(app.submittedAt).toLocaleString()}</div>
        </div>
        <div class="col-sm-6">
          <small class="text-muted d-block">Last Updated</small>
          <div>${new Date(app.updatedAt).toLocaleString()}</div>
        </div>
      </div>
      <h6 class="text-navy fw-bold border-bottom pb-2">Official School Remarks</h6>
      <div class="p-3 rounded mb-3" style="background-color: #f8fafc; border-left: 4px solid var(--accent-navy);">
        <p class="mb-0 text-secondary">${app.adminRemarks || 'No remarks added yet.'}</p>
      </div>
      <h6 class="text-navy fw-bold border-bottom pb-2">Uploaded Verification Documents</h6>
      <ul class="list-group list-group-flush mb-0">
        ${(app.documents || []).map(d => `
          <li class="list-group-item d-flex justify-content-between align-items-center px-0 py-2">
            <div>
              <span class="badge bg-secondary me-2">${d.type}</span>
              <span>${d.name}</span>
            </div>
            <span class="text-muted small">${d.size}</span>
          </li>
        `).join('')}
      </ul>
      <div class="alert alert-warning mt-3 py-2 small mb-0">
        <i class="bi bi-info-circle"></i> As a parent/student, you can view the status of this application, but modifications or approval status changes can only be performed by the central administration.
      </div>
    `;

    const bsModal = new bootstrap.Modal(document.getElementById('studentAppModal'));
    bsModal.show();
  };
}
