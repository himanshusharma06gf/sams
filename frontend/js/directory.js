/**
 * Multi-School Admission Management System (SAMS)
 * Public Directory & School Explorer
 */

document.addEventListener('DOMContentLoaded', () => {
  const searchInput = document.getElementById('searchSchools');
  const cityFilter = document.getElementById('filterCity');
  const classFilter = document.getElementById('filterClass');
  const schoolGrid = document.getElementById('schoolGrid');
  const noResults = document.getElementById('noSchoolsFound');
  const totalCountEl = document.getElementById('totalSchoolsCount');

  // Load and render schools
  function renderSchools() {
    if (!schoolGrid) return;
    const schools = SAMS_API.getSchools();
    const query = searchInput ? searchInput.value.toLowerCase().trim() : '';
    const selectedCity = cityFilter ? cityFilter.value : '';
    const selectedClass = classFilter ? classFilter.value : '';
    const selectedIds = SAMS_API.getSelectedSchools();

    const filtered = schools.filter(s => {
      const matchesQuery = s.name.toLowerCase().includes(query) ||
                           s.city.toLowerCase().includes(query) ||
                           s.description.toLowerCase().includes(query);
      const matchesCity = !selectedCity || s.city.toLowerCase() === selectedCity.toLowerCase();
      const matchesClass = !selectedClass || s.classesOffered.some(c => c.toLowerCase().includes(selectedClass.toLowerCase()));
      return matchesQuery && matchesCity && matchesClass && s.active;
    });

    if (totalCountEl) totalCountEl.textContent = filtered.length;

    if (filtered.length === 0) {
      schoolGrid.innerHTML = '';
      if (noResults) noResults.style.display = 'block';
      return;
    }

    if (noResults) noResults.style.display = 'none';

    schoolGrid.innerHTML = filtered.map(school => {
      const isSelected = selectedIds.includes(school.id);
      return `
        <div class="col-lg-6 col-xl-6 mb-4">
          <div class="card card-sams school-card h-100 ${isSelected ? 'border-primary' : ''}">
            <div class="school-card-img-wrapper">
              <img src="${school.imageUrl}" alt="${school.name}" class="school-card-img" onerror="this.src='https://images.unsplash.com/photo-1580582932707-520aed937b7b?auto=format&fit=crop&w=800&q=80'">
              <span class="school-city-badge">📍 ${school.city}</span>
              <div class="school-select-checkbox-wrapper" onclick="handleSchoolToggle(${school.id})">
                <input type="checkbox" id="chk-school-${school.id}" class="form-check-input" ${isSelected ? 'checked' : ''} style="cursor: pointer;">
                <label for="chk-school-${school.id}" style="cursor: pointer; margin-bottom: 0;">${isSelected ? 'Selected' : 'Select'}</label>
              </div>
            </div>
            <div class="card-body p-4 d-flex flex-column">
              <div class="d-flex justify-content-between align-items-start mb-2">
                <h4 class="card-title mb-0" style="font-size: 1.25rem;">${school.name}</h4>
                <span class="badge bg-warning text-dark font-weight-bold" style="font-size: 0.8rem;">★ ${school.rating}</span>
              </div>
              <p class="text-muted small mb-3">
                <i class="bi bi-geo-alt"></i> ${school.address}
              </p>
              <p class="card-text text-secondary mb-3" style="font-size: 0.92rem; flex-grow: 1;">
                ${school.description}
              </p>
              <div class="mb-3">
                <strong class="d-block small text-dark mb-1">Available Classes:</strong>
                <div>
                  ${school.classesOffered.map(c => `<span class="school-class-pill">${c}</span>`).join('')}
                </div>
              </div>
              <div class="p-2 mb-3 rounded" style="background-color: var(--subtle-blue); border-left: 3px solid var(--accent-navy); font-size: 0.85rem;">
                <strong>Admission Note:</strong> ${school.admissionInfo}
              </div>
              <div class="d-flex gap-2 pt-2 border-top">
                <button class="btn btn-outline-navy flex-grow-1" onclick="openSchoolModal(${school.id})">
                  View Details
                </button>
                <button class="btn ${isSelected ? 'btn-success' : 'btn-gold'} flex-grow-1" onclick="handleApplyDirect(${school.id})">
                  ${isSelected ? '✓ Selected' : 'Apply Now'}
                </button>
              </div>
            </div>
          </div>
        </div>
      `;
    }).join('');

    SAMS_API.updateCartUI();
  }

  // Event Listeners for Filters
  if (searchInput) searchInput.addEventListener('input', renderSchools);
  if (cityFilter) cityFilter.addEventListener('change', renderSchools);
  if (classFilter) classFilter.addEventListener('change', renderSchools);

  // Expose global handlers
  window.handleSchoolToggle = (id) => {
    SAMS_API.toggleSelectSchool(id);
    renderSchools();
  };

  window.handleApplyDirect = (id) => {
    const selected = SAMS_API.getSelectedSchools();
    if (!selected.includes(id)) {
      SAMS_API.toggleSelectSchool(id);
    }
    window.location.href = 'apply.html';
  };

  window.openSchoolModal = (id) => {
    const school = SAMS_API.getSchools().find(s => s.id === id);
    if (!school) return;
    const modalTitle = document.getElementById('schoolModalTitle');
    const modalBody = document.getElementById('schoolModalBody');
    if (!modalTitle || !modalBody) return;

    modalTitle.textContent = school.name;
    modalBody.innerHTML = `
      <img src="${school.imageUrl}" class="img-fluid rounded mb-3 w-100" style="max-height: 280px; object-fit: cover;">
      <h6 class="text-navy fw-bold">Overview</h6>
      <p class="text-secondary">${school.description}</p>
      <div class="row g-3 mb-3">
        <div class="col-sm-6">
          <small class="text-muted d-block">City & Location</small>
          <strong>${school.city}</strong>
          <div class="small text-muted">${school.address}</div>
        </div>
        <div class="col-sm-6">
          <small class="text-muted d-block">Contact Details</small>
          <div>📞 ${school.contactPhone}</div>
          <div>✉️ ${school.contactEmail}</div>
        </div>
      </div>
      <h6 class="text-navy fw-bold">Classes Offered</h6>
      <div class="mb-3">
        ${school.classesOffered.map(c => `<span class="badge bg-light text-dark border p-2 me-1 mb-1">${c}</span>`).join('')}
      </div>
      <div class="alert alert-info py-2 small mb-0">
        <strong>Admission Guidelines:</strong> ${school.admissionInfo}
      </div>
    `;

    const bsModal = new bootstrap.Modal(document.getElementById('schoolDetailsModal'));
    bsModal.show();
  };

  window.resetDirectoryFilters = () => {
    if (searchInput) searchInput.value = '';
    if (cityFilter) cityFilter.value = '';
    if (classFilter) classFilter.value = '';
    renderSchools();
  };

  // Initial render
  renderSchools();
});
