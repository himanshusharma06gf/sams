/**
 * Multi-School Admission Management System (SAMS)
 * Core API & State Management Service
 */

const SAMS_API = (() => {
  const STORAGE_KEYS = {
    AUTH_USER: 'sams_auth_user',
    SELECTED_SCHOOLS: 'sams_selected_schools',
    APPLICATIONS: 'sams_applications',
    STUDENTS: 'sams_students',
    SCHOOLS: 'sams_schools',
  };

  // Fictional Initial Seed Data for Phase 2 Previews
  const DEFAULT_SCHOOLS = [
    {
      id: 1,
      name: "Bright Future Academy",
      slug: "bright-future-academy",
      city: "Vadodara",
      address: "Vasna-Bhayli Road, Bhayli, Vadodara, Gujarat 391410",
      contactPhone: "+91 98250 11223",
      contactEmail: "admissions@brightfuture.edu.in",
      description: "A premier CBSE institution fostering academic excellence, holistic personality development, modern robotics labs, and athletic sports infrastructure.",
      classesOffered: ["Nursery", "Kindergarten", "Class 1 to 5", "Class 6 to 10", "Class 11-12 (Science/Commerce)"],
      admissionInfo: "Admissions open for Academic Session 2026-2027. Early bird applications reviewed within 7 days.",
      imageUrl: "https://images.unsplash.com/photo-1580582932707-520aed937b7b?auto=format&fit=crop&w=800&q=80",
      active: true,
      establishedYear: 2008,
      rating: 4.8
    },
    {
      id: 2,
      name: "Green Valley School",
      slug: "green-valley-school",
      city: "Vadodara",
      address: "Alkapuri Main Avenue, Vadodara, Gujarat 390007",
      contactPhone: "+91 98790 44556",
      contactEmail: "info@greenvalleyschool.org",
      description: "Ranked among top ICSE schools in Vadodara, offering an eco-friendly campus, language immersion, performing arts theatre, and digital smart classrooms.",
      classesOffered: ["Class 1 to 5", "Class 6 to 10", "Class 11-12 (Arts/Commerce)"],
      admissionInfo: "Limited seats available for Class 1 and Class 9. Merit-based scholarships awarded.",
      imageUrl: "https://images.unsplash.com/photo-1562774053-701939374585?auto=format&fit=crop&w=800&q=80",
      active: true,
      establishedYear: 2012,
      rating: 4.6
    },
    {
      id: 3,
      name: "Oxford Public School",
      slug: "oxford-public-school",
      city: "Ahmedabad",
      address: "Near SG Highway, Bodakdev, Ahmedabad, Gujarat 380054",
      contactPhone: "+91 79 2685 9900",
      contactEmail: "contact@oxfordahmedabad.edu.in",
      description: "State-of-the-art international curriculum, Cambridge and CBSE certified with Olympics-size swimming pool and STEM research incubator.",
      classesOffered: ["Nursery", "Kindergarten", "Class 1 to 5", "Class 6 to 10", "Class 11-12 (All Streams)"],
      admissionInfo: "Rolling admissions open for 2026-2027. Personal interaction scheduled post application.",
      imageUrl: "https://images.unsplash.com/photo-1541829070764-84a7d30dd3f3?auto=format&fit=crop&w=800&q=80",
      active: true,
      establishedYear: 2004,
      rating: 4.9
    },
    {
      id: 4,
      name: "Sunrise International School",
      slug: "sunrise-international-school",
      city: "Ahmedabad",
      address: "Science City Road, Sola, Ahmedabad, Gujarat 380060",
      contactPhone: "+91 79 4001 7722",
      contactEmail: "admissions@sunriseschool.org",
      description: "Fostering global innovators through IB & CBSE pedagogy, foreign language electives, artificial intelligence clubs, and outdoor adventure camps.",
      classesOffered: ["Class 1 to 5", "Class 6 to 10", "Class 11-12 (Science/Commerce)"],
      admissionInfo: "Entrance assessment dates published every Saturday. Siblings discount applicable.",
      imageUrl: "https://images.unsplash.com/photo-1523050854058-8df90110c9f1?auto=format&fit=crop&w=800&q=80",
      active: true,
      establishedYear: 2015,
      rating: 4.7
    }
  ];

  const DEFAULT_APPLICATIONS = [
    {
      id: 101,
      applicationNo: "APP-2026-BRIGHT-00101",
      studentId: 1,
      studentName: "Aarav Patel",
      parentName: "Rajesh Patel",
      parentPhone: "+91 98251 23456",
      schoolId: 1,
      schoolName: "Bright Future Academy",
      schoolCity: "Vadodara",
      classApplyingFor: "Class 6 to 10",
      academicSession: "2026-2027",
      status: "APPROVED",
      submittedAt: "2026-11-20T10:30:00",
      updatedAt: "2026-11-23T14:15:00",
      adminRemarks: "Academic records verified. Seat allotted under Science Section B. Welcome kit dispatched.",
      documents: [
        { type: "BIRTH_CERTIFICATE", name: "birth_cert_aarav.pdf", size: "1.2 MB" },
        { type: "PREVIOUS_MARKSHEET", name: "class5_marksheet.pdf", size: "2.4 MB" }
      ]
    },
    {
      id: 102,
      applicationNo: "APP-2026-OXFORD-00102",
      studentId: 1,
      studentName: "Aarav Patel",
      parentName: "Rajesh Patel",
      parentPhone: "+91 98251 23456",
      schoolId: 3,
      schoolName: "Oxford Public School",
      schoolCity: "Ahmedabad",
      classApplyingFor: "Class 6 to 10",
      academicSession: "2026-2027",
      status: "UNDER_REVIEW",
      submittedAt: "2026-11-21T11:45:00",
      updatedAt: "2026-11-24T09:00:00",
      adminRemarks: "Documents under primary verification. Parent interaction scheduled for next Monday.",
      documents: [
        { type: "BIRTH_CERTIFICATE", name: "birth_cert_aarav.pdf", size: "1.2 MB" },
        { type: "PREVIOUS_MARKSHEET", name: "class5_marksheet.pdf", size: "2.4 MB" }
      ]
    },
    {
      id: 103,
      applicationNo: "APP-2026-GREEN-00103",
      studentId: 2,
      studentName: "Diya Sharma",
      parentName: "Vikram Sharma",
      parentPhone: "+91 98980 98765",
      schoolId: 2,
      schoolName: "Green Valley School",
      schoolCity: "Vadodara",
      classApplyingFor: "Class 1 to 5",
      academicSession: "2026-2027",
      status: "PENDING",
      submittedAt: "2026-11-27T16:20:00",
      updatedAt: "2026-11-27T16:20:00",
      adminRemarks: "Application received. Waiting for verification officer assignment.",
      documents: [
        { type: "BIRTH_CERTIFICATE", name: "diya_birth_cert.jpg", size: "850 KB" }
      ]
    },
    {
      id: 104,
      applicationNo: "APP-2026-SUNRISE-00104",
      studentId: 3,
      studentName: "Kabir Mehta",
      parentName: "Anil Mehta",
      parentPhone: "+91 97240 55443",
      schoolId: 4,
      schoolName: "Sunrise International School",
      schoolCity: "Ahmedabad",
      classApplyingFor: "Class 11-12 (Science/Commerce)",
      academicSession: "2026-2027",
      status: "REJECTED",
      submittedAt: "2026-11-15T09:10:00",
      updatedAt: "2026-11-18T16:00:00",
      adminRemarks: "Class 11 Science batch reached full quota capacity. Applicant advised to re-apply for Commerce stream.",
      documents: [
        { type: "BIRTH_CERTIFICATE", name: "kabir_dob.pdf", size: "1.1 MB" },
        { type: "PREVIOUS_MARKSHEET", name: "class10_term1.pdf", size: "3.1 MB" }
      ]
    }
  ];

  // Initialize preview storage if not present
  function initStorage() {
    if (!localStorage.getItem(STORAGE_KEYS.SCHOOLS)) {
      localStorage.setItem(STORAGE_KEYS.SCHOOLS, JSON.stringify(DEFAULT_SCHOOLS));
    }
    if (!localStorage.getItem(STORAGE_KEYS.APPLICATIONS)) {
      localStorage.setItem(STORAGE_KEYS.APPLICATIONS, JSON.stringify(DEFAULT_APPLICATIONS));
    }
  }

  initStorage();

  // Toast UI notification utility
  function showToast(message, type = 'info') {
    let container = document.querySelector('.sams-toast-container');
    if (!container) {
      container = document.createElement('div');
      container.className = 'sams-toast-container';
      document.body.appendChild(container);
    }
    const toast = document.createElement('div');
    toast.className = `sams-toast ${type}`;
    const icons = {
      success: '✓',
      error: '✕',
      warning: '⚠',
      info: 'ℹ'
    };
    toast.innerHTML = `
      <span style="font-weight: bold; font-size: 1.1rem;">${icons[type] || 'ℹ'}</span>
      <div style="flex-grow: 1; font-size: 0.9rem;">${message}</div>
    `;
    container.appendChild(toast);
    setTimeout(() => {
      toast.style.opacity = '0';
      toast.style.transform = 'translateX(100%)';
      toast.style.transition = 'all 0.3s ease';
      setTimeout(() => toast.remove(), 300);
    }, 4000);
  }

  // Authentication State Management
  function getCurrentUser() {
    try {
      return JSON.parse(localStorage.getItem(STORAGE_KEYS.AUTH_USER));
    } catch {
      return null;
    }
  }

  function setCurrentUser(user) {
    if (user) {
      localStorage.setItem(STORAGE_KEYS.AUTH_USER, JSON.stringify(user));
    } else {
      localStorage.removeItem(STORAGE_KEYS.AUTH_USER);
    }
  }

  function logout() {
    setCurrentUser(null);
    showToast('Logged out successfully', 'info');
    setTimeout(() => {
      window.location.href = 'login.html';
    }, 500);
  }

  // School Selection Cart Management
  function getSelectedSchools() {
    try {
      return JSON.parse(localStorage.getItem(STORAGE_KEYS.SELECTED_SCHOOLS)) || [];
    } catch {
      return [];
    }
  }

  function toggleSelectSchool(schoolId) {
    let selected = getSelectedSchools();
    const id = Number(schoolId);
    if (selected.includes(id)) {
      selected = selected.filter(item => item !== id);
    } else {
      selected.push(id);
    }
    localStorage.setItem(STORAGE_KEYS.SELECTED_SCHOOLS, JSON.stringify(selected));
    updateCartUI();
    return selected;
  }

  function clearSelectedSchools() {
    localStorage.removeItem(STORAGE_KEYS.SELECTED_SCHOOLS);
    updateCartUI();
  }

  function updateCartUI() {
    const selected = getSelectedSchools();
    const floatingBar = document.getElementById('cartFloatingBar');
    const countBadge = document.getElementById('selectedSchoolsCount');
    if (floatingBar && countBadge) {
      countBadge.textContent = selected.length;
      if (selected.length > 0) {
        floatingBar.classList.add('show');
      } else {
        floatingBar.classList.remove('show');
      }
    }
  }

  // Application Service Methods
  function getSchools() {
    return JSON.parse(localStorage.getItem(STORAGE_KEYS.SCHOOLS)) || DEFAULT_SCHOOLS;
  }

  function getApplications() {
    return JSON.parse(localStorage.getItem(STORAGE_KEYS.APPLICATIONS)) || DEFAULT_APPLICATIONS;
  }

  function saveApplications(apps) {
    localStorage.setItem(STORAGE_KEYS.APPLICATIONS, JSON.stringify(apps));
  }

  return {
    showToast,
    getCurrentUser,
    setCurrentUser,
    logout,
    getSelectedSchools,
    toggleSelectSchool,
    clearSelectedSchools,
    updateCartUI,
    getSchools,
    getApplications,
    saveApplications,
    DEFAULT_SCHOOLS
  };
})();
