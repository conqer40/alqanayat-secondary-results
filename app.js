// Mock Data (Initial database of students)
const DEFAULT_STUDENTS = [
  {
    seatNo: "10001",
    name: "أحمد محمد محمود السعيد",
    school: "مدرسة القنايات الإعدادية بنين",
    admin: "إدارة القنايات التعليمية",
    arabic: 78,
    english: 58,
    math: 56,
    science: 38,
    social: 37,
    religion: 38,
    art: 18,
    computer: 19
  },
  {
    seatNo: "10002",
    name: "رنا علاء الدين عبد الرحمن",
    school: "مدرسة القنايات الإعدادية بنات",
    admin: "إدارة القنايات التعليمية",
    arabic: 80,
    english: 60,
    math: 59,
    science: 40,
    social: 39,
    religion: 40,
    art: 20,
    computer: 20
  },
  {
    seatNo: "10003",
    name: "محمد مصطفى كامل الشرقاوي",
    school: "مدرسة الشهيد أحمد وحيد",
    admin: "إدارة شرق الزقازيق",
    arabic: 76,
    english: 55,
    math: 58,
    science: 36,
    social: 38,
    religion: 35,
    art: 17,
    computer: 18
  },
  {
    seatNo: "10004",
    name: "فاطمة الزهراء علي البدراوي",
    school: "مدرسة عمر بن الخطاب الإعدادية",
    admin: "إدارة القنايات التعليمية",
    arabic: 79.5,
    english: 59,
    math: 59.5,
    science: 39.5,
    social: 39,
    religion: 39,
    art: 19,
    computer: 19.5
  },
  {
    seatNo: "10005",
    name: "يوسف شريف عبد الحليم",
    school: "مدرسة السادات الإعدادية",
    admin: "إدارة غرب الزقازيق",
    arabic: 74,
    english: 52,
    math: 48,
    science: 32,
    social: 34,
    religion: 32,
    art: 15,
    computer: 16
  },
  {
    seatNo: "10006",
    name: "نور عمرو عبد العزيز سليم",
    school: "مدرسة القنايات الإعدادية بنات",
    admin: "إدارة القنايات التعليمية",
    arabic: 77.5,
    english: 57,
    math: 55.5,
    science: 37,
    social: 38.5,
    religion: 38,
    art: 18,
    computer: 18.5
  },
  {
    seatNo: "10007",
    name: "إبراهيم خالد إبراهيم حسن",
    school: "مدرسة القنايات الإعدادية بنين",
    admin: "إدارة القنايات التعليمية",
    arabic: 32, // Fails Arabic (pass: 40)
    english: 25, // Fails English (pass: 30)
    math: 28, // Fails Math (pass: 30)
    science: 18, // Fails Science (pass: 20)
    social: 22,
    religion: 25,
    art: 12,
    computer: 11
  },
  {
    seatNo: "10008",
    name: "مريم حسن السيد أبو العلا",
    school: "مدرسة الحديثة بنات بالزقازيق",
    admin: "إدارة شرق الزقازيق",
    arabic: 79,
    english: 58.5,
    math: 59,
    science: 39,
    social: 39.5,
    religion: 38,
    art: 19,
    computer: 20
  },
  {
    seatNo: "10009",
    name: "خالد محمود عبد العال",
    school: "مدرسة القنايات الإعدادية بنين",
    admin: "إدارة القنايات التعليمية",
    arabic: 68,
    english: 45,
    math: 42,
    science: 28,
    social: 30,
    religion: 30,
    art: 14,
    computer: 15
  },
  {
    seatNo: "10010",
    name: "سارة محمود صبري النجار",
    school: "مدرسة عمر بن الخطاب الإعدادية",
    admin: "إدارة القنايات التعليمية",
    arabic: 79.5,
    english: 59.5,
    math: 59,
    science: 39.5,
    social: 40,
    religion: 39,
    art: 19.5,
    computer: 19
  }
];

// Subjects Configuration
const SUBJECTS_CONFIG = {
  arabic: { name: "اللغة العربية", max: 80, pass: 40, type: "mandatory" },
  english: { name: "اللغة الإنجليزية", max: 60, pass: 30, type: "mandatory" },
  math: { name: "الرياضيات", max: 60, pass: 30, type: "mandatory" },
  science: { name: "العلوم", max: 40, pass: 20, type: "mandatory" },
  social: { name: "الدراسات الاجتماعية", max: 40, pass: 20, type: "mandatory" },
  religion: { name: "التربية الدينية", max: 40, pass: 20, type: "optional" },
  art: { name: "التربية الفنية", max: 20, pass: 10, type: "optional" },
  computer: { name: "الكمبيوتر وتكنولوجيا المعلومات", max: 20, pass: 10, type: "optional" }
};

// State Variables
let studentsDatabase = [];
let activeSearchTab = "seat"; // 'seat' or 'name'
let isNameSearchEnabled = true;
let charts = { successChart: null, distChart: null };
const USE_STATIC_DATA = true;
const STATIC_DATA_URL = "students.ndjson.gz";
const STATIC_STATS_URL = "stats.json";

// Initialize Application
document.addEventListener("DOMContentLoaded", async () => {
  await loadDatabase();
  initializeTheme();
  initDeviceSelection();
  setupEventListeners();
  updateNameSearchUI();
  await updateStatistics(true); // pass true to populate dropdowns on first load
  if (typeof lucide !== 'undefined') {
    lucide.createIcons();
  }
});

// Global variable to store passcode in memory after successful login
let adminPasscode = "";

// Load Database settings from Backend
async function loadDatabase() {
  studentsDatabase = []; // Kept empty in client-side for security & privacy
  if (USE_STATIC_DATA) {
    isNameSearchEnabled = true;
    return;
  }
  try {
    const res = await fetch('/api/settings');
    const settings = await res.json();
    isNameSearchEnabled = settings.isNameSearchEnabled;
  } catch (e) {
    console.error("Error loading settings from backend:", e);
    isNameSearchEnabled = true;
  }
}

// Setup Event Listeners
function setupEventListeners() {
  // Theme Toggle
  const themeToggleBtn = document.getElementById("themeToggleBtn");
  if (themeToggleBtn) {
    themeToggleBtn.addEventListener("click", toggleTheme);
  }

  // Search Tabs
  const tabSeat = document.getElementById("tabSeat");
  const tabName = document.getElementById("tabName");
  const searchInput = document.getElementById("searchInput");

  if (tabSeat && tabName && searchInput) {
    tabSeat.addEventListener("click", () => {
      activeSearchTab = "seat";
      tabSeat.classList.add("active");
      tabName.classList.remove("active");
      searchInput.placeholder = "أدخل رقم الجلوس المكون من 5 أرقام (مثال: 10002)...";
      searchInput.type = "number";
      searchInput.value = "";
    });

    tabName.addEventListener("click", () => {
      activeSearchTab = "name";
      tabName.classList.add("active");
      tabSeat.classList.remove("active");
      searchInput.placeholder = "أدخل اسم الطالب ثلاثي أو رباعي للبحث...";
      searchInput.type = "text";
      searchInput.value = "";
    });
  }

  // Search Form Submit
  const searchForm = document.getElementById("searchForm");
  if (searchForm) {
    searchForm.addEventListener("submit", (e) => {
      e.preventDefault();
      handleSearch();
    });
  }

  // Admin Modal Controls
  const adminBtn = document.getElementById("adminBtn");
  const adminModal = document.getElementById("adminModal");
  const closeModal = document.getElementById("closeModal");
  const passcodeForm = document.getElementById("passcodeForm");

  if (USE_STATIC_DATA && adminBtn) {
    adminBtn.style.display = "none";
  }
  const adminPanelContent = document.getElementById("adminPanelContent");
  const passcodeFormContainer = document.getElementById("passcodeFormContainer");

  if (adminBtn && adminModal && closeModal) {
    adminBtn.addEventListener("click", () => {
      adminModal.style.display = "flex";
      // Reset view to passcode input
      passcodeFormContainer.style.display = "block";
      adminPanelContent.style.display = "none";
      document.getElementById("adminPasscode").value = "";
    });

    closeModal.addEventListener("click", () => {
      adminModal.style.display = "none";
    });

    // Close modal when clicking outside
    adminModal.addEventListener("click", (e) => {
      if (e.target === adminModal) {
        adminModal.style.display = "none";
      }
    });
  }

  if (passcodeForm) {
    passcodeForm.addEventListener("submit", async (e) => {
      e.preventDefault();
      const code = document.getElementById("adminPasscode").value;
      try {
        const res = await fetch('/api/admin/stats', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ passcode: code })
        });
        if (res.ok) {
          const data = await res.json();
          adminPasscode = code;
          showToast("تم الدخول بنجاح كمسؤول", "success");
          passcodeFormContainer.style.display = "none";
          adminPanelContent.style.display = "block";
          document.getElementById("dbTotalStudents").innerText = data.totalStudents;
        } else {
          showToast("رمز المرور خاطئ! حاول مجدداً", "error");
        }
      } catch (err) {
        console.error("Admin login error:", err);
        showToast("حدث خطأ أثناء التحقق من الرمز", "error");
      }
    });
  }

  // Excel Drag and Drop / File Input
  const fileInput = document.getElementById("excelFileInput");
  const uploadZone = document.getElementById("uploadZone");

  if (uploadZone && fileInput) {
    uploadZone.addEventListener("click", () => fileInput.click());

    uploadZone.addEventListener("dragover", (e) => {
      e.preventDefault();
      uploadZone.style.background = "rgba(217, 119, 6, 0.25)";
    });

    uploadZone.addEventListener("dragleave", () => {
      uploadZone.style.background = "";
    });

    uploadZone.addEventListener("drop", (e) => {
      e.preventDefault();
      uploadZone.style.background = "";
      const files = e.dataTransfer.files;
      if (files.length > 0) {
        handleFileImport(files[0]);
      }
    });

    fileInput.addEventListener("change", (e) => {
      if (e.target.files.length > 0) {
        handleFileImport(e.target.files[0]);
      }
    });
  }

  // Restore Default Data button
  const restoreDefaultBtn = document.getElementById("restoreDefaultBtn");
  if (restoreDefaultBtn) {
    restoreDefaultBtn.addEventListener("click", async () => {
      if (confirm("هل أنت متأكد من رغبتك في استعادة البيانات التجريبية الافتراضية؟ سيؤدي ذلك لمسح أي بيانات تم رفعها.")) {
        try {
          const res = await fetch('/api/admin/reset', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ passcode: adminPasscode })
          });
          if (res.ok) {
            showToast("تمت استعادة البيانات الافتراضية بنجاح", "success");
            await updateStatistics();
            await updateAdminPanelStats();
          } else {
            showToast("فشل استعادة البيانات. رمز المرور غير صالح.", "error");
          }
        } catch (err) {
          console.error("Reset error:", err);
          showToast("حدث خطأ أثناء الاتصال بالخادم.", "error");
        }
      }
    });
  }

  // Download Sample Template Button
  const downloadTemplateBtn = document.getElementById("downloadTemplateBtn");
  if (downloadTemplateBtn) {
    downloadTemplateBtn.addEventListener("click", downloadExcelTemplate);
  }

  // Actions inside Result Card
  const printBtn = document.getElementById("printResultBtn");
  if (printBtn) {
    printBtn.addEventListener("click", () => {
      window.print();
    });
  }

  const shareBtn = document.getElementById("shareResultBtn");
  if (shareBtn) {
    shareBtn.addEventListener("click", () => {
      const studentName = document.getElementById("resStudentName").innerText;
      const studentPercent = document.getElementById("resPercentageText").innerText;
      const shareText = `الحمد لله! حصلت على نتيجة الثانوية العامة بمجموع ${studentPercent} عبر بوابة القنايات اليوم. عقبال الجميع!`;
      
      if (navigator.share) {
        navigator.share({
          title: 'نتيجة الثانوية العامة',
          text: shareText,
          url: window.location.href
        })
        .then(() => showToast("تمت المشاركة بنجاح", "success"))
        .catch((err) => console.log(err));
      } else {
        // Fallback: Copy to clipboard
        navigator.clipboard.writeText(shareText + " " + window.location.href);
        showToast("تم نسخ رسالة النجاح إلى الحافظة لمشاركتها", "success");
      }
    });
  }

  // Toggle name search settings
  const toggleNameSearch = document.getElementById("toggleNameSearch");
  if (toggleNameSearch) {
    toggleNameSearch.addEventListener("change", async (e) => {
      const val = e.target.checked;
      try {
        const res = await fetch('/api/settings', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ passcode: adminPasscode, isNameSearchEnabled: val })
        });
        if (res.ok) {
          isNameSearchEnabled = val;
          updateNameSearchUI();
          showToast(isNameSearchEnabled ? "تم تفعيل البحث بالاسم للطلاب" : "تم إلغاء تفعيل البحث بالاسم للطلاب", "success");
        } else {
          e.target.checked = !val; // Revert checkbox
          showToast("فشل تعديل الإعدادات. رمز المرور غير صالح.", "error");
        }
      } catch (err) {
        e.target.checked = !val;
        console.error("Toggle name search error:", err);
      }
    });
  }

  // Facebook page follow badge close handler
  const closeFbBadge = document.getElementById("closeFbBadge");
  if (closeFbBadge) {
    closeFbBadge.addEventListener("click", () => {
      const badge = document.getElementById("facebookFollowBadge");
      if (badge) {
        badge.style.opacity = 0;
        badge.style.transform = "translateY(20px)";
        setTimeout(() => badge.remove(), 300);
      }
    });
  }

  // Congratulations Card Download handler
  const downloadCongratsBtn = document.getElementById("downloadCongratsBtn");
  if (downloadCongratsBtn) {
    downloadCongratsBtn.addEventListener("click", () => {
      const card = document.getElementById("congratulationsCard");
      if (!card) return;

      showToast("جاري تجهيز كارت التهنئة للتحميل...", "success");

      // Render congrats-card container using html2canvas
      html2canvas(card, {
        scale: 2, // High resolution
        useCORS: true,
        backgroundColor: null
      }).then(canvas => {
        try {
          const imgUrl = canvas.toDataURL("image/png");
          const link = document.createElement("a");
          const studentName = document.getElementById("congratsStudentName").innerText.trim();
          link.download = `تهنئة_${studentName}.png`;
          link.href = imgUrl;
          document.body.appendChild(link);
          link.click();
          document.body.removeChild(link);
          showToast("تم تحميل كارت التهنئة بنجاح!", "success");
        } catch (e) {
          console.error("Download card error", e);
          showToast("حدث خطأ أثناء تحميل الكارت", "error");
        }
      }).catch(err => {
        console.error("html2canvas render error", err);
        showToast("حدث خطأ أثناء تصدير الصورة", "error");
      });
    });
  }

  // Congratulations Card Share handler
  const shareCongratsBtn = document.getElementById("shareCongratsBtn");
  if (shareCongratsBtn) {
    shareCongratsBtn.addEventListener("click", () => {
      const studentName = document.getElementById("congratsStudentName").innerText;
      const studentPercent = document.getElementById("congratsPercent").innerText;
      const shareText = `تهنئة بالنجاح والتفوق للابن/الابنة العزيزة ${studentName} بمجموع ${studentPercent} عبر بوابة القنايات اليوم!`;
      
      if (navigator.share) {
        navigator.share({
          title: 'كارت تهنئة بالنجاح',
          text: shareText,
          url: window.location.href
        })
        .then(() => showToast("تمت المشاركة بنجاح", "success"))
        .catch((err) => console.log(err));
      } else {
        // Fallback: Copy to clipboard
        navigator.clipboard.writeText(shareText + " " + window.location.href);
        showToast("تم نسخ رسالة التهنئة إلى الحافظة لمشاركتها", "success");
      }
    });
  }

  // Statistics Scope Filters
  const statsScope = document.getElementById("statsScope");
  const statsAdmin = document.getElementById("statsAdmin");
  const statsSchool = document.getElementById("statsSchool");
  const statsAdminContainer = document.getElementById("statsAdminContainer");
  const statsSchoolContainer = document.getElementById("statsSchoolContainer");

  if (statsScope && statsAdmin && statsSchool) {
    statsScope.addEventListener("change", () => {
      const scope = statsScope.value;
      if (scope === "all") {
        statsAdminContainer.style.display = "none";
        statsSchoolContainer.style.display = "none";
      } else if (scope === "admin") {
        statsAdminContainer.style.display = "flex";
        statsSchoolContainer.style.display = "none";
      } else if (scope === "school") {
        statsAdminContainer.style.display = "none";
        statsSchoolContainer.style.display = "flex";
      }
      updateStatistics();
    });

    statsAdmin.addEventListener("change", updateStatistics);
    statsSchool.addEventListener("change", updateStatistics);
  }
}

// Helper to normalize Arabic string for comparison (Alef, Teh Marbuta, Yeh, Tashkeel)
function normalizeArabic(text) {
  if (!text) return "";
  let str = text.toString().trim().toLowerCase();
  
  // Remove Arabic diacritics (tashkeel)
  str = str.replace(/[\u064B-\u0652]/g, "");
  
  // Normalize Alefs (أ, إ, آ, ٱ -> ا)
  str = str.replace(/[أإآٱ]/g, "ا");
  
  // Normalize Teh Marbuta (ة -> ه)
  str = str.replace(/ة/g, "ه");
  
  // Normalize Yeh and Alef Maksura (ي, ى -> ي)
  str = str.replace(/ى/g, "ي");
  
  return str;
}

// Compare two Arabic strings by normalising and stripping spaces to ignore spacing errors
function matchArabicNames(studentName, query) {
  const normStudent = normalizeArabic(studentName).replace(/\s+/g, "");
  const normQuery = normalizeArabic(query).replace(/\s+/g, "");
  return normStudent.includes(normQuery);
}

function rowToStudent(row) {
  return {
    seatNo: String(row[0]),
    name: row[1],
    school: "الثانوية العامة",
    admin: "الثانوية العامة",
    arabic: 0,
    english: 0,
    math: 0,
    science: 0,
    social: 0,
    religion: 0,
    art: 0,
    computer: 0,
    total: Number(row[2]) || 0,
    status: row[3] || "",
    ranks: {
      govRank: null,
      govTotal: 919396,
      adminRank: null,
      adminTotal: 919396,
      schoolRank: null,
      schoolTotal: 919396
    }
  };
}

async function searchStaticStudents(query, type, limit = 100) {
  if (!("DecompressionStream" in window)) {
    throw new Error("المتصفح لا يدعم قراءة ملف النتيجة المضغوط. يرجى استخدام Chrome أو Edge حديث.");
  }

  const response = await fetch(STATIC_DATA_URL);
  if (!response.ok || !response.body) {
    throw new Error("تعذر تحميل ملف النتيجة.");
  }

  const stream = response.body
    .pipeThrough(new DecompressionStream("gzip"))
    .pipeThrough(new TextDecoderStream());

  const reader = stream.getReader();
  const results = [];
  const wantedSeat = query.toString();
  let buffer = "";

  while (true) {
    const { value, done } = await reader.read();
    if (done) break;
    buffer += value;

    const lines = buffer.split("\n");
    buffer = lines.pop() || "";

    for (const line of lines) {
      if (!line.trim()) continue;
      const student = rowToStudent(JSON.parse(line));
      const isMatch = type === "seat"
        ? student.seatNo === wantedSeat
        : matchArabicNames(student.name, query);

      if (isMatch) {
        results.push(student);
        if (type === "seat" || results.length >= limit) {
          await reader.cancel();
          return results;
        }
      }
    }
  }

  if (buffer.trim()) {
    const student = rowToStudent(JSON.parse(buffer));
    const isMatch = type === "seat"
      ? student.seatNo === wantedSeat
      : matchArabicNames(student.name, query);
    if (isMatch) results.push(student);
  }

  return results;
}

async function searchStudents(query, type) {
  if (USE_STATIC_DATA) {
    return searchStaticStudents(query, type);
  }

  const res = await fetch('/api/students/search', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ query, type })
  });

  if (res.status === 403) {
    const errData = await res.json();
    throw new Error(errData.error);
  }

  return res.json();
}

// Search student logic
async function handleSearch() {
  const query = document.getElementById("searchInput").value.trim();
  const resultsSection = document.getElementById("resultsSection");
  const noResultContainer = document.getElementById("noResultContainer");

  if (!query) {
    showToast("يرجى إدخال قيمة للبحث", "error");
    return;
  }

  try {
    const foundStudents = await searchStudents(query, activeSearchTab);

    if (foundStudents.length === 0) {
      showToast("عذراً، لم يتم العثور على أي نتائج تطابق بحثك.", "error");
      resultsSection.style.display = "none";
      return;
    }

    // If multiple students found (name search can match multiple)
    if (foundStudents.length > 1) {
      showNameSearchResultsList(foundStudents);
    } else {
      displayStudentResult(foundStudents[0]);
    }
  } catch (e) {
    console.error("Error searching students:", e);
    showToast("حدث خطأ أثناء الاتصال بالخادم للبحث.", "error");
  }
}

// Global hook for selecting a student from name list
window.selectStudentFromNameList = async function(seatNo) {
  const list = document.getElementById("searchResultsList");
  if (list) list.remove();

  try {
    const students = await searchStudents(seatNo, "seat");
    if (students.length > 0) {
      displayStudentResult(students[0]);
    }
  } catch (err) {
    console.error("Error selecting student:", err);
    showToast("حدث خطأ أثناء فتح نتيجة الطالب.", "error");
  }
};

// Render list of matching names so user can choose the right one
function showNameSearchResultsList(students) {
  const resultsSection = document.getElementById("resultsSection");
  
  // Clear any existing list
  const existingList = document.getElementById("searchResultsList");
  if (existingList) existingList.remove();

  // Create list container
  const listContainer = document.createElement("div");
  listContainer.id = "searchResultsList";
  listContainer.className = "glass";
  listContainer.style.padding = "24px";
  listContainer.style.marginTop = "20px";
  listContainer.style.borderRadius = "var(--border-radius-md)";
  listContainer.style.animation = "fadeInUp 0.3s ease";

  let htmlContent = `<h3 style="margin-bottom:16px;color:var(--primary-color);">تم العثور على أكثر من طالب بهذا الاسم، يرجى اختيار الطالب المطلوب:</h3>`;
  htmlContent += `<div style="display:grid;gap:12px;">`;
  
  students.forEach(s => {
    htmlContent += `
      <button onclick="selectStudentFromNameList('${s.seatNo}')" class="btn btn-outline" style="text-align:right;justify-content:space-between;width:100%;padding:14px 20px;">
        <span><strong>${s.name}</strong> (رقم جلوس: ${s.seatNo})</span>
        <span style="font-size:0.85rem;color:var(--text-muted);">${s.school}</span>
      </button>
    `;
  });
  
  htmlContent += `</div>`;
  listContainer.innerHTML = htmlContent;

  // Insert before resultsSection
  resultsSection.parentNode.insertBefore(listContainer, resultsSection);
  resultsSection.style.display = "none";
  listContainer.scrollIntoView({ behavior: "smooth" });
}

// Parse individual student score details and display
function displayStudentResult(student) {
  const resultsSection = document.getElementById("resultsSection");
  
  // Set basic info
  document.getElementById("resStudentName").innerText = student.name;
  document.getElementById("resSeatNo").innerText = student.seatNo;
  document.getElementById("resSchool").innerText = student.school;
  document.getElementById("resAdmin").innerText = student.admin;

  const tableBody = document.getElementById("gradesTableBody");
  tableBody.innerHTML = "";

  const hasTotalOnlyResult = student.total !== undefined && student.total !== null && student.total !== "";
  let totalMandatoryMax = 320;
  let totalMandatoryEarned = hasTotalOnlyResult ? Number(student.total) : 0;
  let percentage = ((totalMandatoryEarned / totalMandatoryMax) * 100).toFixed(2);
  let isOverallSuccess = (student.status || "").toString().includes("ناجح");

  if (hasTotalOnlyResult) {
    const row = document.createElement("tr");
    row.innerHTML = `
      <td>المجموع الكلي</td>
      <td class="${isOverallSuccess ? '' : 'fail-grade'}">${totalMandatoryEarned}</td>
      <td>${totalMandatoryMax}</td>
      <td>160</td>
      <td>
        <span class="subject-badge ${isOverallSuccess ? 'subject-mandatory' : 'subject-optional'}">
          ${student.status || (isOverallSuccess ? 'ناجح' : 'له دور ثان')}
        </span>
      </td>
    `;
    tableBody.appendChild(row);
  } else {
    let hasFailedMandatory = false;

    // Loop through configured subjects
    for (const [key, config] of Object.entries(SUBJECTS_CONFIG)) {
      const score = student[key] !== undefined ? Number(student[key]) : 0;
      const isPass = score >= config.pass;
      const isMandatory = config.type === "mandatory";

      if (isMandatory) {
        totalMandatoryEarned += score;
        if (!isPass) {
          hasFailedMandatory = true;
        }
      }

      const row = document.createElement("tr");
      row.innerHTML = `
        <td>${config.name}</td>
        <td class="${isPass ? '' : 'fail-grade'}">${score}</td>
        <td>${config.max}</td>
        <td>${config.pass}</td>
        <td>
          <span class="subject-badge ${isMandatory ? 'subject-mandatory' : 'subject-optional'}">
            ${isMandatory ? 'تضاف للمجموع' : 'لا تضاف للمجموع'}
          </span>
        </td>
      `;
      tableBody.appendChild(row);
    }

    percentage = ((totalMandatoryEarned / totalMandatoryMax) * 100).toFixed(2);
    isOverallSuccess = totalMandatoryEarned >= (totalMandatoryMax / 2) && !hasFailedMandatory;
  }

  // Update Status Badge
  const statusBadge = document.getElementById("resStatusBadge");
  if (isOverallSuccess) {
    statusBadge.className = "result-badge-status badge-success";
    statusBadge.innerHTML = `<i data-lucide="check-circle-2"></i> ناجح`;
  } else {
    statusBadge.className = "result-badge-status badge-danger";
    statusBadge.innerHTML = `<i data-lucide="x-circle"></i> راسب أو له دور ثان`;
  }

  // Update Summary numbers
  document.getElementById("resTotalEarned").innerText = totalMandatoryEarned;
  document.getElementById("resTotalMax").innerText = totalMandatoryMax;
  document.getElementById("resPercentageText").innerText = `${percentage}%`;

  // Animate Circle Progress
  const circleFill = document.getElementById("circleProgressFill");
  if (circleFill) {
    const radius = 45;
    const circumference = 2 * Math.PI * radius; // 282.74
    const offset = circumference - (percentage / 100) * circumference;
    circleFill.style.strokeDashoffset = offset;
  }

  // Re-initialize icons for dynamic content
  if (typeof lucide !== 'undefined') {
    lucide.createIcons();
  }

  // Show section & scroll
  resultsSection.style.display = "block";
  
  // Display pre-calculated student rankings from server
  const ranks = student.ranks || { schoolRank: 1, schoolTotal: 1, adminRank: 1, adminTotal: 1, govRank: 1, govTotal: 1 };
  document.getElementById("resSchoolRank").innerText = ranks.schoolRank ? `${ranks.schoolRank} من ${ranks.schoolTotal}` : "غير متاح";
  document.getElementById("resAdminRank").innerText = ranks.adminRank ? `${ranks.adminRank} من ${ranks.adminTotal}` : "غير متاح";
  document.getElementById("resGovRank").innerText = ranks.govRank ? `${ranks.govRank} من ${ranks.govTotal}` : "غير متاح";

  // Update Congratulations Card
  const congratsContainer = document.getElementById("congratulationsCardContainer");
  if (congratsContainer) {
    if (isOverallSuccess) {
      document.getElementById("congratsStudentName").innerText = student.name;
      document.getElementById("congratsScore").innerText = `${totalMandatoryEarned} / ${totalMandatoryMax}`;
      document.getElementById("congratsPercent").innerText = `${percentage}%`;
      congratsContainer.style.display = "block";
    } else {
      congratsContainer.style.display = "none";
    }
  }

  resultsSection.scrollIntoView({ behavior: "smooth" });
  showToast("تم تحميل النتيجة بنجاح", "success");
}

// File importing logic using SheetJS
function handleFileImport(file) {
  const fileType = file.name.split('.').pop().toLowerCase();
  if (fileType !== 'xlsx' && fileType !== 'xls' && fileType !== 'csv') {
    showToast("يرجى رفع ملف بصيغة Excel أو CSV فقط", "error");
    return;
  }

  const reader = new FileReader();
  reader.onload = (e) => {
    try {
      const data = new Uint8Array(e.target.result);
      const workbook = XLSX.read(data, { type: 'array' });
      const firstSheetName = workbook.SheetNames[0];
      const sheet = workbook.Sheets[firstSheetName];
      const rawJson = XLSX.utils.sheet_to_json(sheet);

      if (rawJson.length === 0) {
        showToast("الملف المرفوع فارغ!", "error");
        return;
      }

      // Map Excel column names to our database schema
      // We search for column names that match standard terms
      const keyMap = {
        seatNo: ["رقم الجلوس", "رقم_الجلوس", "seat_no", "seat", "seatno"],
        name: ["الاسم", "اسم الطالب", "الاسم ثلاثي", "name", "student_name"],
        school: ["المدرسة", "اسم المدرسة", "school", "school_name"],
        admin: ["الإدارة", "الإدارة التعليمية", "admin", "administration"],
        arabic: ["اللغة العربية", "عربي", "arabic", "ar"],
        english: ["اللغة الإنجليزية", "إنجليزي", "english", "en"],
        math: ["الرياضيات", "رياضة", "رياضيات", "math", "ma"],
        science: ["العلوم", "علوم", "science", "sc"],
        social: ["الدراسات الاجتماعية", "دراسات", "social", "so"],
        religion: ["التربية الدينية", "دين", "religion", "re"],
        art: ["التربية الفنية", "رسم", "art", "ar_study"],
        computer: ["حاسب آلي", "كمبيوتر", "computer", "co"],
        total: ["المجموع", "مجموع", "total", "score"],
        status: ["الحالة", "status", "result_status"]
      };

      const parsedStudents = rawJson.map((row) => {
        const student = {};
        for (const [dbKey, alternatives] of Object.entries(keyMap)) {
          // Find matching key in Excel row
          const matchedKey = Object.keys(row).find(excelKey => 
            alternatives.includes(excelKey.trim().toLowerCase()) || 
            alternatives.includes(excelKey.trim())
          );
          if (matchedKey !== undefined) {
            student[dbKey] = row[matchedKey];
          } else {
            // Default values if missing
            if (dbKey === "total") {
              student[dbKey] = "";
            } else {
              student[dbKey] = dbKey === "name" || dbKey === "school" || dbKey === "admin" || dbKey === "status" ? "غير محدد" : 0;
            }
          }
        }
        return student;
      });

      // Simple validation: check if seat number and name exist
      const isValid = parsedStudents.every(s => s.seatNo && s.name && s.name !== "غير محدد");
      if (!isValid) {
        showToast("يرجى التأكد من احتواء الملف على أعمدة باسم الطالب ورقم الجلوس على الأقل.", "error");
        return;
      }

      // Update Database by sending Excel data to Server API
      fetch('/api/admin/import', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ passcode: adminPasscode, students: parsedStudents })
      })
      .then(async res => {
        if (res.ok) {
          showToast(`تم استيراد ${parsedStudents.length} طالب بنجاح!`, "success");
          await updateStatistics(true); // reload filters from backend
          await updateAdminPanelStats();
          document.getElementById("adminModal").style.display = "none";
        } else {
          showToast("فشل رفع البيانات إلى الخادم. رمز المرور غير صالح.", "error");
        }
      })
      .catch(err => {
        console.error("Import error:", err);
        showToast("حدث خطأ أثناء رفع الملف للخادم.", "error");
      });
    } catch (error) {
      console.error(error);
      showToast("حدث خطأ أثناء قراءة ملف إكسل. تأكد من سلامة الملف.", "error");
    }
  };
  
  reader.readAsArrayBuffer(file);
}

// Download Excel Template for easy entry
function downloadExcelTemplate() {
  const headers = [
    "رقم الجلوس", "الاسم", "المدرسة", "الإدارة التعليمية", 
    "اللغة العربية", "اللغة الإنجليزية", "الرياضيات", "العلوم", 
    "الدراسات الاجتماعية", "التربية الدينية", "التربية الفنية", "الكمبيوتر"
  ];
  
  const sampleData = [
    [10001, "أحمد محمد محمود", "مدرسة القنايات", "إدارة القنايات التعليمية", 78, 58, 56, 38, 37, 38, 18, 19],
    [10002, "مريم حسن السيد", "مدرسة القنايات بنات", "إدارة القنايات التعليمية", 80, 60, 59, 40, 39, 40, 20, 20]
  ];

  const wsData = [headers, ...sampleData];
  const wb = XLSX.utils.book_new();
  const ws = XLSX.utils.aoa_to_sheet(wsData);
  XLSX.utils.book_append_sheet(wb, ws, "الدرجات");
  
  XLSX.writeFile(wb, "نموذج_رفع_الدرجات.xlsx");
  showToast("بدء تحميل نموذج درجات الإكسل", "success");
}

// Statistics Calculators & Graphics
async function updateStatistics(isFirstLoad = false) {
  const scope = document.getElementById("statsScope") ? document.getElementById("statsScope").value : "all";
  const adminVal = document.getElementById("statsAdmin") ? document.getElementById("statsAdmin").value : "";
  const schoolVal = document.getElementById("statsSchool") ? document.getElementById("statsSchool").value : "";

  try {
    let data;

    if (USE_STATIC_DATA) {
      const res = await fetch(STATIC_STATS_URL);
      if (!res.ok) throw new Error("Unable to load static stats");
      const text = await res.text();
      data = JSON.parse(text.replace(/^\uFEFF/, ""));
    } else {
      const res = await fetch('/api/students/stats', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ scope, admin: adminVal, school: schoolVal })
      });
      data = await res.json();
    }

    // Set numbers in UI
    document.getElementById("statTotalStudents").innerText = data.total;
    document.getElementById("statPassCount").innerText = data.passed;
    document.getElementById("statSuccessRate").innerText = `${data.passRate.toFixed(1)}%`;

    // Populate drop-downs on first load
    if (isFirstLoad) {
      populateFilterOptions(
        data.admins || ["الثانوية العامة"],
        data.schools || ["الثانوية العامة"]
      );
    }

    // Render Charts
    renderChartsData(data.passed, data.failed, data.distribution);
  } catch (e) {
    console.error("Error loading stats:", e);
  }
}

// Render ChartJS elements
function renderChartsData(passCount, failCount, distribution) {
  // Chart 1: Success Rate Pie Chart
  const ctxSuccess = document.getElementById("successRateChart");
  if (ctxSuccess) {
    if (charts.successChart) charts.successChart.destroy();
    
    // Determine colors based on dark mode
    const isDark = document.body.getAttribute("data-theme") === "dark";
    const textColor = isDark ? "#e2e8f0" : "#1e293b";

    charts.successChart = new Chart(ctxSuccess, {
      type: 'doughnut',
      data: {
        labels: ['ناجحين', 'راسبين/دور ثان'],
        datasets: [{
          data: [passCount, failCount],
          backgroundColor: ['#10b981', '#ef4444'],
          borderColor: isDark ? '#1e293b' : '#ffffff',
          borderWidth: 2
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: {
            position: 'bottom',
            labels: { color: textColor, font: { family: 'Cairo', weight: 600 } }
          }
        }
      }
    });
  }

  // Chart 2: Grade Distributions Bar Chart
  const ctxDist = document.getElementById("gradeDistChart");
  if (ctxDist) {
    if (charts.distChart) charts.distChart.destroy();

    const isDark = document.body.getAttribute("data-theme") === "dark";
    const gridColor = isDark ? "rgba(255, 255, 255, 0.1)" : "rgba(0, 0, 0, 0.05)";
    const textColor = isDark ? "#e2e8f0" : "#1e293b";

    charts.distChart = new Chart(ctxDist, {
      type: 'bar',
      data: {
        labels: Object.keys(distribution),
        datasets: [{
          label: 'عدد الطلاب',
          data: Object.values(distribution),
          backgroundColor: '#3b82f6',
          borderRadius: 6
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: { display: false }
        },
        scales: {
          x: {
            grid: { color: gridColor },
            ticks: { color: textColor, font: { family: 'Cairo' } }
          },
          y: {
            grid: { color: gridColor },
            ticks: { color: textColor, font: { family: 'Cairo' } },
            beginAtZero: true
          }
        }
      }
    });
  }
}

// Populate Dropdown Filter Options
function populateFilterOptions(administrations = [], schools = []) {
  const statsAdmin = document.getElementById("statsAdmin");
  const statsSchool = document.getElementById("statsSchool");

  const adminOptionsHTML = administrations.map(admin => `<option value="${admin}">${admin}</option>`).join("");
  if (statsAdmin) statsAdmin.innerHTML = adminOptionsHTML;

  const schoolOptionsHTML = schools.map(school => `<option value="${school}">${school}</option>`).join("");
  if (statsSchool) statsSchool.innerHTML = schoolOptionsHTML;
}

// Admin Panel Stats updater
async function updateAdminPanelStats() {
  try {
    const res = await fetch('/api/admin/stats', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ passcode: adminPasscode })
    });
    if (res.ok) {
      const data = await res.json();
      document.getElementById("dbTotalStudents").innerText = data.totalStudents;
    }
  } catch (err) {
    console.error("Error updating admin stats:", err);
  }
}

// UI Toast Notification helper
function showToast(message, type = "success") {
  const container = document.getElementById("toastContainer");
  if (!container) return;

  const toast = document.createElement("div");
  toast.className = `toast toast-${type}`;
  toast.innerHTML = message;

  container.appendChild(toast);

  // Auto remove after 4 seconds
  setTimeout(() => {
    toast.style.opacity = 0;
    toast.style.transform = "translateX(-30px)";
    toast.style.transition = "opacity 0.3s, transform 0.3s";
    setTimeout(() => toast.remove(), 300);
  }, 4000);
}

// Theme logic
function initializeTheme() {
  const savedTheme = localStorage.getItem("elsalhy_theme") || "light";
  document.body.setAttribute("data-theme", savedTheme);
}

function toggleTheme() {
  const currentTheme = document.body.getAttribute("data-theme");
  const newTheme = currentTheme === "dark" ? "light" : "dark";
  document.body.setAttribute("data-theme", newTheme);
  localStorage.setItem("elsalhy_theme", newTheme);
  
  // Re-render charts to update grid & text colors
  updateStatistics();
}

// Update name search UI tab state
function updateNameSearchUI() {
  const tabName = document.getElementById("tabName");
  const toggleNameSearch = document.getElementById("toggleNameSearch");
  
  if (toggleNameSearch) {
    toggleNameSearch.checked = isNameSearchEnabled;
  }
  
  if (tabName) {
    if (isNameSearchEnabled) {
      tabName.style.display = "flex";
    } else {
      tabName.style.display = "none";
      // If the current active search tab is name, switch to seat number search
      if (activeSearchTab === "name") {
        const tabSeat = document.getElementById("tabSeat");
        if (tabSeat) tabSeat.click();
      }
    }
  }
}

// Device View Selection Management
function initDeviceSelection() {
  const overlay = document.getElementById("devicePortalOverlay");
  const optionBtns = document.querySelectorAll(".device-option-btn");
  
  optionBtns.forEach(btn => {
    btn.addEventListener("click", () => {
      const device = btn.getAttribute("data-device");
      applyDeviceMode(device);
    });
  });

  // Check if there is a saved choice in localStorage
  const savedDevice = localStorage.getItem("elsalhy_simulated_device");
  if (savedDevice) {
    applyDeviceMode(savedDevice);
  }
}

function applyDeviceMode(device) {
  const overlay = document.getElementById("devicePortalOverlay");
  if (overlay) {
    overlay.style.opacity = 0;
    overlay.style.pointerEvents = "none";
    setTimeout(() => {
      overlay.style.display = "none";
    }, 450);
  }

  // Reset simulated classes
  document.body.classList.remove("device-desktop", "device-laptop", "device-mobile");
  
  // Add selected simulated device class
  document.body.classList.add(`device-${device}`);
  
  // Save selection
  localStorage.setItem("elsalhy_simulated_device", device);

  // Initialize/recreate floating device switch option
  createFloatingDeviceSwitcher();
}

function createFloatingDeviceSwitcher() {
  let switcher = document.getElementById("floatingDeviceSwitcher");
  if (!switcher) {
    switcher = document.createElement("button");
    switcher.id = "floatingDeviceSwitcher";
    switcher.className = "floating-device-switcher glass";
    switcher.innerHTML = `<i data-lucide="monitor-smartphone" style="width:16px;height:16px;"></i><span>تغيير وضع العرض</span>`;
    document.body.appendChild(switcher);
    
    if (typeof lucide !== 'undefined') {
      lucide.createIcons();
    }

    switcher.addEventListener("click", () => {
      const overlay = document.getElementById("devicePortalOverlay");
      if (overlay) {
        overlay.style.display = "flex";
        overlay.style.opacity = 1;
        overlay.style.pointerEvents = "auto";
      }
    });
  }
}
