/**
 * Multi-School Admission Management System (SAMS)
 * Central Super Admin Portal Controller
 */

document.addEventListener('DOMContentLoaded', () => {
  const adminContainer = document.getElementById('adminPortalContainer');
  if (!adminContainer) return;

  initAdminDashboard();
});

function initAdminDashboard() {
  // Elements
  const statTotalStudents = document.getElementById('statTotalStudents');
  const statTotalSchools = document.getElementById('statTotalSchools');
  const statTotalApps = document.getElementById('statTotalApps');
  const statPendingApps = document.getElementById('statPendingApps');
  const statApprovedApps = document.getElementById('statApprovedApps');
  const statRejectedApps = document.getElementById('statRejectedApps');

  const appTableBody = document.getElementById('adminAppsTableBody');
  const searchInput = document.getElementById('adminAppSearch');
  const filterSchool = document.getElementById('adminFilterSchool');
  const filterCity = document.getElementById('adminFilterCity');
  const filterStatus = document.getElementById('adminFilterStatus');
  const schoolsTableBody = document.getElementById('adminSchoolsTableBody');
  const studentsTableBody = document.getElementById('adminStudentsTableBody');

  // Populate School Filter dropdown
  function populateFilterSchools() {
    if (!filterSchool) return;
    const schools = SAMS_API.getSchools();
    filterSchool.innerHTML = '<option value="">All Schools</option>' +
      schools.map(s => `<option value="${s.id}">${s.name}</option>`).join('');
  }

  // Calculate & Refresh Metrics Counters
  function refreshStats() {
    const apps = SAMS_API.getApplications();
    const schools = SAMS_API.getSchools();

    // Unique students count
    const studentIds = new Set(apps.map(a => a.studentName));

    if (statTotalStudents) statTotalStudents.textContent = studentIds.size;
    if (statTotalSchools) statTotalSchools.textContent = schools.filter(s => s.active).length;
    if (statTotalApps) statTotalApps.textContent = apps.length;
    if (statPendingApps) statPendingApps.textContent = apps.filter(a => a.status === 'PENDING').length;
    if (statApprovedApps) statApprovedApps.textContent = apps.filter(a => a.status === 'APPROVED').length;
    if (statRejectedApps) statRejectedApps.textContent = apps.filter(a => a.status === 'REJECTED').length;
  }

  // Status Badge Helper
  function getAdminBadge(status) {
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

  // Render Applications Table with Filters & Search
  function renderApplicationsTable() {
    if (!appTableBody) return;
    const apps = SAMS_API.getApplications();
    const query = searchInput ? searchInput.value.toLowerCase().trim() : '';
    const schoolVal = filterSchool ? filterSchool.value : '';
    const cityVal = filterCity ? filterCity.value : '';
    const statusVal = filterStatus ? filterStatus.value : '';

    const filtered = apps.filter(app => {
      const matchQuery = app.applicationNo.toLowerCase().includes(query) ||
                         app.studentName.toLowerCase().includes(query) ||
                         app.schoolName.toLowerCase().includes(query);
      const matchSchool = !schoolVal || String(app.schoolId) === schoolVal;
      const matchCity = !cityVal || app.schoolCity.toLowerCase() === cityVal.toLowerCase();
      const matchStatus = !statusVal || app.status === statusVal;
      return matchQuery && matchSchool && matchCity && matchStatus;
    });

    if (filtered.length === 0) {
      appTableBody.innerHTML = `
        <tr>
          <td colspan="7" class="text-center py-4 text-muted">
            <i class="bi bi-folder2-open d-block fs-3 mb-2"></i>
            No applications found matching your criteria.
          </td>
        </tr>
      `;
      return;
    }

    appTableBody.innerHTML = filtered.map(app => `
      <tr>
        <td>
          <span class="fw-bold text-navy">${app.applicationNo}</span>
          <div class="small text-muted">${new Date(app.submittedAt).toLocaleDateString()}</div>
        </td>
        <td>
          <strong>${app.studentName}</strong>
          <div class="small text-muted">${app.parentName} (${app.parentPhone})</div>
        </td>
        <td>
          <strong>${app.schoolName}</strong>
          <div class="small text-muted">📍 ${app.schoolCity}</div>
        </td>
        <td><span class="badge bg-light text-dark border">${app.classApplyingFor}</span></td>
        <td>${getAdminBadge(app.status)}</td>
        <td>
          <div class="small text-truncate" style="max-width: 180px;" title="${app.adminRemarks}">
            ${app.adminRemarks || '—'}
          </div>
        </td>
        <td>
          <button class="btn btn-sm btn-navy" onclick="openAdminReviewModal('${app.applicationNo}')">
            Review / Action
          </button>
        </td>
      </tr>
    `).join('');
  }

  // Event Listeners for Filters
  if (searchInput) searchInput.addEventListener('input', renderApplicationsTable);
  if (filterSchool) filterSchool.addEventListener('change', renderApplicationsTable);
  if (filterCity) filterCity.addEventListener('change', renderApplicationsTable);
  if (filterStatus) filterStatus.addEventListener('change', renderApplicationsTable);

  // Review & Status Update Modal Handler
  window.openAdminReviewModal = (appNo) => {
    const app = SAMS_API.getApplications().find(a => a.applicationNo === appNo);
    if (!app) return;

    const modalTitle = document.getElementById('reviewModalTitle');
    const modalBody = document.getElementById('reviewModalBody');
    if (!modalTitle || !modalBody) return;

    modalTitle.textContent = `Review Application - ${app.applicationNo}`;
    modalBody.innerHTML = `
      <div class="row g-3 mb-3">
        <div class="col-md-6">
          <div class="p-3 bg-light rounded">
            <small class="text-muted d-block">Student Details</small>
            <h5 class="text-navy mb-1">${app.studentName}</h5>
            <div>Parent: <strong>${app.parentName}</strong></div>
            <div>Phone: <strong>${app.parentPhone}</strong></div>
          </div>
        </div>
        <div class="col-md-6">
          <div class="p-3 bg-light rounded">
            <small class="text-muted d-block">Institution Details</small>
            <h5 class="text-navy mb-1">${app.schoolName}</h5>
            <div>Location: <strong>${app.schoolCity}</strong></div>
            <div>Target Class: <strong>${app.classApplyingFor}</strong></div>
          </div>
        </div>
      </div>

      <div class="mb-3">
        <h6 class="text-navy fw-bold border-bottom pb-2">Submitted Verification Documents</h6>
        <div class="list-group">
          ${(app.documents || []).map(d => `
            <div class="list-group-item d-flex justify-content-between align-items-center">
              <div>
                <span class="badge bg-secondary me-2">${d.type}</span>
                <span>${d.name}</span>
                <span class="text-muted small ms-2">(${d.size})</span>
              </div>
              <button class="btn btn-sm btn-outline-primary" onclick="SAMS_API.showToast('Document verified successfully (secure preview)', 'info')">
                View File
              </button>
            </div>
          `).join('')}
        </div>
      </div>

      <div class="card p-3 border-primary mb-3">
        <h6 class="text-navy fw-bold mb-2">Administrative Decision</h6>
        <div class="mb-3">
          <label class="form-label-sams">Application Status</label>
          <select id="updateStatusSelect" class="form-select form-select-sams">
            <option value="PENDING" ${app.status === 'PENDING' ? 'selected' : ''}>PENDING (Awaiting Action)</option>
            <option value="UNDER_REVIEW" ${app.status === 'UNDER_REVIEW' ? 'selected' : ''}>UNDER_REVIEW (Documents/Interview in progress)</option>
            <option value="APPROVED" ${app.status === 'APPROVED' ? 'selected' : ''}>APPROVED (Admission Granted)</option>
            <option value="REJECTED" ${app.status === 'REJECTED' ? 'selected' : ''}>REJECTED (Seat Full / Ineligible)</option>
          </select>
        </div>
        <div class="mb-2">
          <label class="form-label-sams">Super Admin Remarks / Reason</label>
          <textarea id="updateRemarksText" class="form-control form-control-sams" rows="3" placeholder="Enter remarks, instructions or reasons for the student/parent...">${app.adminRemarks || ''}</textarea>
        </div>
      </div>

      <div class="d-flex justify-content-end gap-2">
        <button type="button" class="btn btn-secondary" data-bs-dismiss="modal">Cancel</button>
        <button type="button" class="btn btn-gold" onclick="saveAdminStatusDecision('${app.applicationNo}')">
          Save Decision & Update Status
        </button>
      </div>
    `;

    const bsModal = new bootstrap.Modal(document.getElementById('adminReviewModal'));
    bsModal.show();
  };

  // Save Status Decision
  window.saveAdminStatusDecision = (appNo) => {
    const newStatus = document.getElementById('updateStatusSelect')?.value;
    const newRemarks = document.getElementById('updateRemarksText')?.value;

    const apps = SAMS_API.getApplications();
    const appIndex = apps.findIndex(a => a.applicationNo === appNo);

    if (appIndex !== -1) {
      apps[appIndex].status = newStatus;
      apps[appIndex].adminRemarks = newRemarks;
      apps[appIndex].updatedAt = new Date().toISOString();
      SAMS_API.saveApplications(apps);

      // Dismiss modal
      const modalEl = document.getElementById('adminReviewModal');
      const bsModal = bootstrap.Modal.getInstance(modalEl);
      if (bsModal) bsModal.hide();

      SAMS_API.showToast(`Application ${appNo} updated to ${newStatus}!`, 'success');
      refreshStats();
      renderApplicationsTable();
    }
  };

  // Render Schools Management Table
  function renderSchoolsManagement() {
    if (!schoolsTableBody) return;
    const schools = SAMS_API.getSchools();
    schoolsTableBody.innerHTML = schools.map(s => `
      <tr>
        <td>
          <img src="${s.imageUrl}" class="rounded me-2" style="width: 44px; height: 44px; object-fit: cover;">
          <strong class="text-navy">${s.name}</strong>
        </td>
        <td>📍 ${s.city}</td>
        <td>${s.contactPhone}</td>
        <td>${s.classesOffered.length} Classes</td>
        <td>
          <span class="badge ${s.active ? 'bg-success' : 'bg-danger'}">
            ${s.active ? 'Active' : 'Inactive'}
          </span>
        </td>
        <td>
          <button class="btn btn-sm ${s.active ? 'btn-outline-danger' : 'btn-outline-success'}" onclick="toggleSchoolStatus(${s.id})">
            ${s.active ? 'Deactivate' : 'Activate'}
          </button>
        </td>
      </tr>
    `).join('');
  }

  // Toggle School active state
  window.toggleSchoolStatus = (schoolId) => {
    const schools = SAMS_API.getSchools();
    const idx = schools.findIndex(s => s.id === schoolId);
    if (idx !== -1) {
      schools[idx].active = !schools[idx].active;
      localStorage.setItem('sams_schools', JSON.stringify(schools));
      SAMS_API.showToast(`${schools[idx].name} status updated!`, 'info');
      renderSchoolsManagement();
      populateFilterSchools();
      refreshStats();
    }
  };

  // Render Student Accounts
  function renderStudentsManagement() {
    if (!studentsTableBody) return;
    const apps = SAMS_API.getApplications();
    const studentMap = new Map();

    apps.forEach(app => {
      if (!studentMap.has(app.studentName)) {
        studentMap.set(app.studentName, {
          name: app.studentName,
          parent: app.parentName,
          phone: app.parentPhone,
          appsCount: 1,
          latestDate: app.submittedAt
        });
      } else {
        const item = studentMap.get(app.studentName);
        item.appsCount++;
      }
    });

    const students = Array.from(studentMap.values());
    studentsTableBody.innerHTML = students.map((st, idx) => `
      <tr>
        <td><strong>#STU-00${idx + 1}</strong></td>
        <td><strong class="text-navy">${st.name}</strong></td>
        <td>${st.parent}</td>
        <td>${st.phone}</td>
        <td><span class="badge bg-primary">${st.appsCount} School(s)</span></td>
        <td><span class="badge bg-success">Active</span></td>
      </tr>
    `).join('');
  }

  // Export Applications to CSV
  window.exportApplicationsCSV = () => {
    const apps = SAMS_API.getApplications();
    const headers = ["Application ID", "Student Name", "Parent Name", "Contact", "School Name", "City", "Class", "Session", "Status", "Submission Date", "Remarks"];
    const rows = apps.map(a => [
      `"${a.applicationNo}"`,
      `"${a.studentName}"`,
      `"${a.parentName}"`,
      `"${a.parentPhone}"`,
      `"${a.schoolName}"`,
      `"${a.schoolCity}"`,
      `"${a.classApplyingFor}"`,
      `"${a.academicSession}"`,
      `"${a.status}"`,
      `"${new Date(a.submittedAt).toLocaleDateString()}"`,
      `"${(a.adminRemarks || '').replace(/"/g, '""')}"`
    ]);

    const csvContent = "data:text/csv;charset=utf-8," + [headers.join(','), ...rows.map(r => r.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `sams_applications_report_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    SAMS_API.showToast('CSV Report exported successfully!', 'success');
  };

  // Add School Modal Submission
  window.addNewSchool = (e) => {
    e.preventDefault();
    const name = document.getElementById('newSchoolName').value;
    const city = document.getElementById('newSchoolCity').value;
    const phone = document.getElementById('newSchoolPhone').value;
    const email = document.getElementById('newSchoolEmail').value;
    const address = document.getElementById('newSchoolAddress').value;
    const desc = document.getElementById('newSchoolDesc').value;

    const schools = SAMS_API.getSchools();
    const newSchool = {
      id: Date.now(),
      name: name,
      slug: name.toLowerCase().replace(/\s+/g, '-'),
      city: city,
      address: address,
      contactPhone: phone,
      contactEmail: email,
      description: desc,
      classesOffered: ["Nursery to 5", "Class 6 to 10", "Class 11-12"],
      admissionInfo: "Admissions currently active for the ongoing session.",
      imageUrl: "https://images.unsplash.com/photo-1541829070764-84a7d30dd3f3?auto=format&fit=crop&w=800&q=80",
      active: true,
      rating: 4.5
    };

    schools.unshift(newSchool);
    localStorage.setItem('sams_schools', JSON.stringify(schools));

    const modalEl = document.getElementById('addSchoolModal');
    const bsModal = bootstrap.Modal.getInstance(modalEl);
    if (bsModal) bsModal.hide();

    SAMS_API.showToast(`New school "${name}" added successfully!`, 'success');
    renderSchoolsManagement();
    populateFilterSchools();
    refreshStats();
  };

  // Tab switching
  window.switchAdminTab = (tabId, linkEl) => {
    document.querySelectorAll('.tab-content-panel').forEach(p => p.classList.remove('active'));
    document.querySelectorAll('.sidebar-link').forEach(l => l.classList.remove('active'));

    const targetPanel = document.getElementById(tabId);
    if (targetPanel) targetPanel.classList.add('active');
    if (linkEl) linkEl.classList.add('active');
  };

  // Initial runs
  populateFilterSchools();
  refreshStats();
  renderApplicationsTable();
  renderSchoolsManagement();
  renderStudentsManagement();
}
