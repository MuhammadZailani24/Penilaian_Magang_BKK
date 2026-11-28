// ============================================================
// KONFIGURASI UTAMA (SESUAIKAN URL APPS SCRIPT ANDA DI SINI)
// ============================================================
const CONFIG = {
  APPS_SCRIPT_URL: "https://script.google.com/macros/s/AKfycbz-qvqjPdp8feAGl63hbRYkoG_ls7C8ThTfGVuxX7MNp3hxWBT4KMVlYCIASX4NCp0laA/exec",
  ADMIN_PIN: "202601", // Harus sama dengan ADMIN_PIN di Code.gs
  MUSIC_VOLUME: 0.55,   // Volume lagu latar (0.0 sampai 1.0)
  MAHASISWA: {
    nama: "Muhammad Zailani",
    npm: "2310010229",
    prodi: "Teknik Informatika – FTI UNISKA MAB",
    instansi: "Balai Kekarantinaan Kesehatan Kelas 1 Banjarmasin",
    periode: "1 September - 30 November 2026"
  }
};

// ============================================================
// DAFTAR 20 PERTANYAAN PENILAIAN MAGANG (4 KATEGORI @ 5 BUTIR)
// ============================================================
const QUESTION_CATEGORIES = [
  {
    title: "A. Disiplin, Etika & Sikap Kerja",
    icon: "fa-user-check",
    questions: [
      "Ketepatan waktu kehadiran (disiplin jam masuk dan pulang kerja) selama menjalani magang.",
      "Kepatuhan terhadap tata tertib, SOP, dan aturan berpakaian di lingkungan Balai Kekarantinaan Kesehatan Kelas 1 Banjarmasin.",
      "Etika, sopan santun, dan sikap hormat terhadap pimpinan, pegawai, maupun pengguna layanan.",
      "Tanggung jawab dan komitmen dalam menjaga kerahasiaan data serta fasilitas instansi.",
      "Kejujuran, integritas, dan ketekunan dalam menjalankan tugas sehari-hari."
    ]
  },
  {
    title: "B. Kemampuan Teknis & Penguasaan Bidang Kerja",
    icon: "fa-laptop-code",
    questions: [
      "Pemahaman terhadap alur kerja dan kebutuhan sistem maupun administrasi di unit penempatan magang.",
      "Kemampuan mengaplikasikan ilmu pengetahuan dan keterampilan teknis (IT/pemrograman/administrasi) untuk mendukung pekerjaan kantor.",
      "Ketelitian, kerapian, dan akurasi dalam menyelesaikan pekerjaan atau mengembangkan sistem/dokumen.",
      "Kemampuan menganalisis kendala teknis maupun operasional serta memberikan solusi yang tepat.",
      "Kecepatan beradaptasi dengan perangkat lunak, alur digital, maupun lingkungan kerja baru."
    ]
  },
  {
    title: "C. Kualitas Hasil Kerja & Produktivitas",
    icon: "fa-award",
    questions: [
      "Kesesuaian hasil pekerjaan dengan instruksi dan standar yang diharapkan pembimbing/pegawai.",
      "Ketepatan waktu dalam menyelesaikan setiap tugas atau proyek yang diberikan.",
      "Efektivitas dan manfaat nyata dari hasil kerja mahasiswa bagi kelancaran tugas unit kerja.",
      "Kemampuan mengelola prioritas pekerjaan saat mendapatkan beberapa tugas secara bersamaan.",
      "Konsistensi performa dan kualitas kerja dari awal hingga akhir masa magang."
    ]
  },
  {
    title: "D. Komunikasi, Kerja Sama Tim & Inisiatif",
    icon: "fa-people-group",
    questions: [
      "Kemampuan berkomunikasi secara jelas, efektif, dan santun dengan pembimbing lapangan maupun rekan kerja.",
      "Kemampuan bekerja sama dan berkolaborasi dalam tim lintas bagian/wilayah kerja.",
      "Inisiatif dan sikap proaktif dalam menawarkan bantuan atau mengusulkan perbaikan tanpa selalu menunggu perintah.",
      "Keterbukaan dalam menerima kritik, arahan, dan masukan evaluasi dari pegawai maupun pembimbing.",
      "Antusiasme, motivasi belajar, dan semangat berkontribusi selama kegiatan magang berlangsung."
    ]
  }
];

const SCALE_LABELS = ["Sangat Kurang", "Kurang", "Cukup", "Baik", "Sangat Baik"];

// State Aplikasi
let evaluatorData = {
  nama: "",
  noWa: "",
  jabatan: "",
  instansi: CONFIG.MAHASISWA.instansi
};
let adminRecords = [];
let isMusicStarted = false;

// ============================================================
// INISIALISASI HALAMAN & MUSIK OTOMATIS TANPA TOMBOL STOP
// ============================================================
document.addEventListener("DOMContentLoaded", () => {
  document.getElementById("dispNamaMahasiswa").textContent = CONFIG.MAHASISWA.nama;
  document.getElementById("dispNpmMahasiswa").textContent = `NPM: ${CONFIG.MAHASISWA.npm}`;
  document.getElementById("dispProdiMahasiswa").textContent = CONFIG.MAHASISWA.prodi;
  document.getElementById("dispInstansiMahasiswa").textContent = CONFIG.MAHASISWA.instansi;
  document.getElementById("dispPeriodeMahasiswa").textContent = CONFIG.MAHASISWA.periode;
  document.getElementById("inputInstansi").value = CONFIG.MAHASISWA.instansi;

  initLockedBackgroundMusic();
  renderQuestions();
  bindEvents();
});

function initLockedBackgroundMusic() {
  const audio = document.getElementById("bgMusic");
  if (!audio) return;

  audio.volume = CONFIG.MUSIC_VOLUME;
  audio.loop = true;

  const firstTouchEvents = ["pointerdown", "touchstart", "click", "keydown"];

  function removeFirstTouchListeners() {
    firstTouchEvents.forEach((evt) => {
      document.removeEventListener(evt, triggerPlay);
    });
  }

  function triggerPlay() {
    if (isMusicStarted && !audio.paused) return;
    audio.play()
      .then(() => {
        isMusicStarted = true;
        removeFirstTouchListeners();
      })
      .catch(() => {});
  }

  triggerPlay();

  firstTouchEvents.forEach((evt) => {
    document.addEventListener(evt, triggerPlay, { passive: true });
  });

  audio.addEventListener("pause", () => {
    if (isMusicStarted && !document.hidden) {
      audio.play().catch(() => {});
    }
  });
}

// ============================================================
// RENDER 20 PERTANYAAN & PROGRESS
// ============================================================
function renderQuestions() {
  const container = document.getElementById("questionsContainer");
  container.innerHTML = "";
  let globalIndex = 1;

  QUESTION_CATEGORIES.forEach((cat) => {
    const catBox = document.createElement("div");
    catBox.className = "question-category-box";

    let html = `<h4><i class="fa-solid ${cat.icon}"></i> ${cat.title}</h4>`;

    cat.questions.forEach((qText) => {
      const qNum = globalIndex++;
      html += `
        <div class="q-item" id="qCard_${qNum}">
          <div class="q-text">${qNum}. ${qText}</div>
          <div class="rating-options">
            ${[1, 2, 3, 4, 5]
              .map(
                (val) => `
              <label class="rating-label">
                <input type="radio" name="q_${qNum}" value="${val}" onchange="handleRatingChange(${qNum})" />
                <div class="rating-box">
                  <span class="num">${val}</span>
                  <span class="desc">${SCALE_LABELS[val - 1]}</span>
                </div>
              </label>
            `
              )
              .join("")}
          </div>
        </div>
      `;
    });

    catBox.innerHTML = html;
    container.appendChild(catBox);
  });
}

function handleRatingChange(qNum) {
  const card = document.getElementById(`qCard_${qNum}`);
  if (card) card.classList.remove("unanswered-highlight");
  updateProgress();
}

function updateProgress() {
  let answered = 0;
  for (let i = 1; i <= 20; i++) {
    if (document.querySelector(`input[name="q_${i}"]:checked`)) {
      answered++;
    }
  }
  document.getElementById("progressText").textContent = `${answered} / 20 Terjawab`;
  document.getElementById("progressFill").style.width = `${(answered / 20) * 100}%`;
}

// ============================================================
// EVENT LISTENERS & NAVIGASI STEP
// ============================================================
function bindEvents() {
  document.getElementById("formIdentitas").addEventListener("submit", (e) => {
    e.preventDefault();
    const nama = document.getElementById("inputNama").value.trim();
    const noWa = document.getElementById("inputNoWa").value.trim();
    const jabatan = document.getElementById("inputJabatan").value.trim();

    let valid = true;
    document.getElementById("errNama").textContent = "";
    document.getElementById("errNoWa").textContent = "";
    document.getElementById("errJabatan").textContent = "";

    if (nama.length < 3) {
      document.getElementById("errNama").textContent = "Nama lengkap penilai wajib diisi.";
      valid = false;
    }
    if (!/^[0-9+]{9,15}$/.test(noWa.replace(/[\s-]/g, ""))) {
      document.getElementById("errNoWa").textContent = "Masukkan nomor WhatsApp yang valid (9–15 digit).";
      valid = false;
    }
    if (jabatan.length < 2) {
      document.getElementById("errJabatan").textContent = "Jabatan / bagian wajib diisi.";
      valid = false;
    }

    if (!valid) return;

    evaluatorData = {
      nama,
      noWa,
      jabatan,
      instansi: CONFIG.MAHASISWA.instansi
    };

    document.getElementById("summaryPenilaiNama").textContent = evaluatorData.nama;
    document.getElementById("summaryPenilaiJabatan").textContent = `${evaluatorData.jabatan} (${evaluatorData.noWa})`;

    switchStep(2);
  });

  document.getElementById("btnBackToStep1").addEventListener("click", () => switchStep(1));
  document.getElementById("btnPrevStep").addEventListener("click", () => switchStep(1));

  document.getElementById("formKuesioner").addEventListener("submit", async (e) => {
    e.preventDefault();

    const jawaban = [];
    let firstUnanswered = null;

    for (let i = 1; i <= 20; i++) {
      const checked = document.querySelector(`input[name="q_${i}"]:checked`);
      const card = document.getElementById(`qCard_${i}`);
      if (!checked) {
        card.classList.add("unanswered-highlight");
        if (!firstUnanswered) firstUnanswered = card;
      } else {
        card.classList.remove("unanswered-highlight");
        jawaban.push(Number(checked.value));
      }
    }

    if (firstUnanswered) {
      firstUnanswered.scrollIntoView({ behavior: "smooth", block: "center" });
      alert("Mohon lengkapi seluruh 20 pertanyaan penilaian sebelum mengirim.");
      return;
    }

    const catatan = document.getElementById("inputCatatan").value.trim();
    const btnSubmit = document.getElementById("btnSubmitPenilaian");
    btnSubmit.disabled = true;
    btnSubmit.innerHTML = `<i class="fa-solid fa-spinner fa-spin"></i> <span>Menyimpan Penilaian...</span>`;

    const payload = {
      ...evaluatorData,
      jawaban,
      catatan
    };

    try {
      const response = await fetch(CONFIG.APPS_SCRIPT_URL, {
        method: "POST",
        body: JSON.stringify(payload)
      });
      const result = await response.json();

      if (result.status === "success") {
        const total = jawaban.reduce((a, b) => a + b, 0);
        const rata = (total / 20).toFixed(2);
        document.getElementById("finalResultSummary").innerHTML = `
          <p><strong>Penilai:</strong> ${evaluatorData.nama}</p>
          <p><strong>Jabatan:</strong> ${evaluatorData.jabatan}</p>
          <p><strong>Instansi:</strong> ${evaluatorData.instansi}</p>
          <p><strong>Rata-Rata Skor:</strong> ${rata} / 5.00 (Nilai: ${total}/100)</p>
        `;
        switchStep(3);
      } else {
        throw new Error(result.message || "Gagal menyimpan data.");
      }
    } catch (err) {
      alert("Terjadi kesalahan saat mengirim data ke server: " + err.message);
    } finally {
      btnSubmit.disabled = false;
      btnSubmit.innerHTML = `<i class="fa-solid fa-paper-plane"></i> <span>Kirim Penilaian</span>`;
    }
  });

  // Admin Modal & Controls
  document.getElementById("btnOpenAdmin").addEventListener("click", () => {
    document.getElementById("adminLoginModal").classList.remove("hidden");
    document.getElementById("inputAdminPin").focus();
  });

  document.getElementById("btnCloseModal").addEventListener("click", () => {
    document.getElementById("adminLoginModal").classList.add("hidden");
  });

  document.getElementById("formAdminLogin").addEventListener("submit", (e) => {
    e.preventDefault();
    const pin = document.getElementById("inputAdminPin").value.trim();
    if (pin === CONFIG.ADMIN_PIN) {
      document.getElementById("errAdminPin").textContent = "";
      document.getElementById("inputAdminPin").value = "";
      document.getElementById("adminLoginModal").classList.add("hidden");
      openAdminDashboard();
    } else {
      document.getElementById("errAdminPin").textContent = "PIN Admin tidak sesuai!";
    }
  });

  document.getElementById("btnCloseAdmin").addEventListener("click", () => {
    document.getElementById("sectionAdminPanel").classList.add("hidden");
    document.getElementById("stepperContainer").classList.remove("hidden");
    switchStep(1);
  });

  document.getElementById("btnRefreshAdmin").addEventListener("click", loadAdminData);
  document.getElementById("btnExportAllPdf").addEventListener("click", exportAllToPDF);
}

function switchStep(step) {
  ["sectionStep1", "sectionStep2", "sectionStep3", "sectionAdminPanel"].forEach((id) => {
    document.getElementById(id).classList.add("hidden");
  });

  [1, 2, 3].forEach((s) => {
    const el = document.getElementById(`stepIndicator${s}`);
    el.classList.remove("active", "done");
    if (s < step) el.classList.add("done");
    if (s === step) el.classList.add("active");
  });

  document.getElementById(`sectionStep${step}`).classList.remove("hidden");
  window.scrollTo({ top: 0, behavior: "smooth" });
}

// ============================================================
// PANEL ADMIN, REKAP DATA & HAPUS DATA SINKRON GOOGLE SHEETS
// ============================================================
function openAdminDashboard() {
  ["sectionStep1", "sectionStep2", "sectionStep3", "stepperContainer"].forEach((id) => {
    document.getElementById(id).classList.add("hidden");
  });
  document.getElementById("sectionAdminPanel").classList.remove("hidden");
  loadAdminData();
}

async function loadAdminData() {
  const tbody = document.getElementById("adminTableBody");
  tbody.innerHTML = `<tr><td colspan="9" class="text-center"><i class="fa-solid fa-spinner fa-spin"></i> Mengambil data dari Google Sheets...</td></tr>`;

  try {
    const url = `${CONFIG.APPS_SCRIPT_URL}?action=getData&pin=${encodeURIComponent(CONFIG.ADMIN_PIN)}`;
    const res = await fetch(url);
    const json = await res.json();

    if (json.status !== "success") throw new Error(json.message);
    adminRecords = json.data || [];
    renderAdminTable();
  } catch (err) {
    tbody.innerHTML = `<tr><td colspan="9" class="text-center" style="color:#dc2626;">Gagal memuat data: ${err.message}</td></tr>`;
  }
}

function renderAdminTable() {
  const tbody = document.getElementById("adminTableBody");
  const total = adminRecords.length;

  document.getElementById("kpiTotalPenilai").textContent = total;

  if (total === 0) {
    document.getElementById("kpiRataSkor").textContent = "0.00";
    document.getElementById("kpiNilaiAkhir").textContent = "0.0";
    document.getElementById("kpiPredikat").textContent = "Belum ada data";
    tbody.innerHTML = `<tr><td colspan="9" class="text-center">Belum ada penilai yang mengisi kuesioner.</td></tr>`;
    return;
  }

  const avgSkor = adminRecords.reduce((acc, r) => acc + r.rataRata, 0) / total;
  const avgNilai = adminRecords.reduce((acc, r) => acc + r.nilaiAkhir, 0) / total;
  const predikatAkhir = avgNilai >= 85 ? "Sangat Baik" : avgNilai >= 75 ? "Baik" : "Cukup";

  document.getElementById("kpiRataSkor").textContent = avgSkor.toFixed(2);
  document.getElementById("kpiNilaiAkhir").textContent = avgNilai.toFixed(1);
  document.getElementById("kpiPredikat").textContent = `Predikat: ${predikatAkhir}`;

  tbody.innerHTML = adminRecords
    .map(
      (r, idx) => `
      <tr>
        <td>${idx + 1}</td>
        <td>${r.waktu}</td>
        <td><strong>${r.nama}</strong></td>
        <td>${r.jabatan}</td>
        <td>${r.noWa}</td>
        <td>${r.rataRata.toFixed(2)}</td>
        <td><strong>${r.nilaiAkhir.toFixed(1)}</strong></td>
        <td><span class="badge-grade">${r.predikat}</span></td>
        <td>
          <div class="action-btn-group">
            <button type="button" class="btn btn-outline btn-sm" onclick="exportSingleToPDF(${idx})" title="Unduh PDF Penilai Ini">
              <i class="fa-solid fa-file-pdf"></i> PDF
            </button>
            <button type="button" class="btn btn-danger-outline btn-sm" onclick="deleteRecord(${idx}, this)" title="Hapus Data Permanen">
              <i class="fa-solid fa-trash-can"></i> Hapus
            </button>
          </div>
        </td>
      </tr>
    `
    )
    .join("");
}

async function deleteRecord(index, btnElement) {
  const rec = adminRecords[index];
  if (!rec) return;

  const isConfirmed = confirm(
    `Apakah Anda yakin ingin menghapus data penilaian dari:\n\n` +
    `Nama: ${rec.nama}\n` +
    `Jabatan: ${rec.jabatan}\n` +
    `Nilai: ${rec.nilaiAkhir.toFixed(1)} (${rec.predikat})\n\n` +
    `Data di Google Sheets juga akan dihapus secara permanen.`
  );

  if (!isConfirmed) return;

  const originalHtml = btnElement.innerHTML;
  btnElement.disabled = true;
  btnElement.innerHTML = `<i class="fa-solid fa-spinner fa-spin"></i>`;

  try {
    const response = await fetch(CONFIG.APPS_SCRIPT_URL, {
      method: "POST",
      body: JSON.stringify({
        action: "delete",
        pin: CONFIG.ADMIN_PIN,
        rowNumber: rec.rowNumber,
        nama: rec.nama,
        noWa: rec.noWa
      })
    });

    const result = await response.json();

    if (result.status === "success") {
      await loadAdminData(); // Sinkronisasi ulang tabel & KPI setelah baris terhapus
    } else {
      throw new Error(result.message || "Gagal menghapus data di Google Sheets.");
    }
  } catch (err) {
    alert("Gagal menghapus data: " + err.message);
    btnElement.disabled = false;
    btnElement.innerHTML = originalHtml;
  }
}

// ============================================================
// GENERATOR PDF OTOMATIS (REKAP KESELURUHAN & PER PENILAI)
// ============================================================
function getAllQuestionsFlat() {
  const list = [];
  QUESTION_CATEGORIES.forEach((cat) => {
    cat.questions.forEach((q) => list.push(q));
  });
  return list;
}

function exportAllToPDF() {
  if (adminRecords.length === 0) {
    alert("Belum ada data penilaian untuk direkap ke PDF.");
    return;
  }

  const { jsPDF } = window.jspdf;
  const doc = new jsPDF("p", "mm", "a4");
  const totalPenilai = adminRecords.length;
  const avgSkor = (adminRecords.reduce((a, b) => a + b.rataRata, 0) / totalPenilai).toFixed(2);
  const avgNilai = (adminRecords.reduce((a, b) => a + b.nilaiAkhir, 0) / totalPenilai).toFixed(1);
  const predikat = avgNilai >= 85 ? "SANGAT BAIK" : avgNilai >= 75 ? "BAIK" : "CUKUP";

  // Header Dokumen
  doc.setFillColor(15, 118, 110);
  doc.rect(14, 14, 182, 22, "F");
  doc.setTextColor(255, 255, 255);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(13);
  doc.text("REKAPITULASI HASIL PENILAIAN KINERJA MAGANG", 105, 23, { align: "center" });
  doc.setFontSize(9.5);
  doc.setFont("helvetica", "normal");
  doc.text("BALAI KEKARANTINAAN KESEHATAN KELAS 1 BANJARMASIN", 105, 30, { align: "center" });

  // Identitas Mahasiswa
  doc.setTextColor(15, 23, 42);
  doc.setFontSize(10);
  let y = 44;
  const info = [
    ["Nama Mahasiswa", `: ${CONFIG.MAHASISWA.nama}`],
    ["NPM / Program Studi", `: ${CONFIG.MAHASISWA.npm} / ${CONFIG.MAHASISWA.prodi}`],
    ["Instansi Magang", `: ${CONFIG.MAHASISWA.instansi}`],
    ["Periode Magang", `: ${CONFIG.MAHASISWA.periode}`],
    ["Jumlah Penilai", `: ${totalPenilai} Orang Pegawai / Pembimbing`],
    ["Nilai Rata-Rata Akhir", `: ${avgSkor} / 5.00  (Konversi Skala 100: ${avgNilai} - ${predikat})`]
  ];
  info.forEach(([label, val]) => {
    doc.setFont("helvetica", "bold");
    doc.text(label, 14, y);
    doc.setFont("helvetica", "normal");
    doc.text(val, 58, y);
    y += 6;
  });

  // Tabel 1: Daftar Penilai
  doc.setFont("helvetica", "bold");
  doc.text("I. Daftar Penilai & Rekapitulasi Nilai", 14, y + 4);

  doc.autoTable({
    startY: y + 7,
    head: [["No", "Nama Penilai", "Jabatan", "No. WhatsApp", "Skor (1-5)", "Nilai (100)", "Predikat"]],
    body: adminRecords.map((r, i) => [
      i + 1,
      r.nama,
      r.jabatan,
      r.noWa,
      r.rataRata.toFixed(2),
      r.nilaiAkhir.toFixed(1),
      r.predikat
    ]),
    theme: "grid",
    headStyles: { fillColor: [15, 118, 110], fontSize: 8.5 },
    bodyStyles: { fontSize: 8.5 }
  });

  // Tabel 2: Rata-Rata Per Butir Pertanyaan (Q1 - Q20)
  const questions = getAllQuestionsFlat();
  const indikatorRows = questions.map((qText, qIdx) => {
    const sum = adminRecords.reduce((acc, rec) => acc + (rec.jawaban[qIdx] || 0), 0);
    const mean = (sum / totalPenilai).toFixed(2);
    return [qIdx + 1, qText, mean];
  });

  doc.setFont("helvetica", "bold");
  doc.text("II. Rata-Rata Skor Per Indikator Penilaian (20 Butir)", 14, doc.lastAutoTable.finalY + 10);

  doc.autoTable({
    startY: doc.lastAutoTable.finalY + 13,
    head: [["No", "Aspek / Indikator Penilaian", "Rata-Rata"]],
    body: indikatorRows,
    theme: "grid",
    headStyles: { fillColor: [15, 118, 110], fontSize: 8.5 },
    bodyStyles: { fontSize: 8 },
    columnStyles: {
      0: { cellWidth: 10, halign: "center" },
      2: { cellWidth: 24, halign: "center", fontStyle: "bold" }
    }
  });

  // Tabel 3: Catatan & Saran Penilai
  doc.setFont("helvetica", "bold");
  doc.text("III. Catatan & Masukan Penilai", 14, doc.lastAutoTable.finalY + 10);

  doc.autoTable({
    startY: doc.lastAutoTable.finalY + 13,
    head: [["No", "Nama Penilai", "Catatan / Evaluasi"]],
    body: adminRecords.map((r, i) => [i + 1, r.nama, r.catatan || "-"]),
    theme: "grid",
    headStyles: { fillColor: [15, 118, 110], fontSize: 8.5 },
    bodyStyles: { fontSize: 8 }
  });

  // Kolom Pengesahan
  let signY = doc.lastAutoTable.finalY + 16;
  if (signY > 250) {
    doc.addPage();
    signY = 25;
  }
  const today = new Date().toLocaleDateString("id-ID", { day: "numeric", month: "long", year: "numeric" });
  doc.setFont("helvetica", "normal");
  doc.setFontSize(9.5);
  doc.text(`Banjarmasin, ${today}`, 135, signY);
  doc.text("Mengetahui / Pembimbing Lapangan,", 135, signY + 5);
  doc.text("( .................................................... )", 135, signY + 26);

  doc.save(`Rekap_Penilaian_Magang_${CONFIG.MAHASISWA.nama.replace(/\s+/g, "_")}.pdf`);
}

function exportSingleToPDF(index) {
  const rec = adminRecords[index];
  if (!rec) return;

  const { jsPDF } = window.jspdf;
  const doc = new jsPDF("p", "mm", "a4");
  const questions = getAllQuestionsFlat();

  doc.setFillColor(15, 118, 110);
  doc.rect(14, 14, 182, 20, "F");
  doc.setTextColor(255, 255, 255);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(12);
  doc.text("LEMBAR PENILAIAN KINERJA MAGANG (INDIVIDU)", 105, 23, { align: "center" });
  doc.setFontSize(9);
  doc.setFont("helvetica", "normal");
  doc.text(rec.instansi.toUpperCase(), 105, 29, { align: "center" });

  doc.setTextColor(15, 23, 42);
  doc.setFontSize(9.5);
  let y = 42;
  const meta = [
    ["Nama / NPM Mahasiswa", `: ${CONFIG.MAHASISWA.nama} (${CONFIG.MAHASISWA.npm})`],
    ["Periode Magang", `: ${CONFIG.MAHASISWA.periode}`],
    ["Nama Penilai", `: ${rec.nama}`],
    ["Jabatan / Bagian", `: ${rec.jabatan}`],
    ["No. WhatsApp Penilai", `: ${rec.noWa}`],
    ["Waktu Penilaian", `: ${rec.waktu}`],
    ["Hasil Akhir", `: ${rec.rataRata.toFixed(2)} / 5.00 (Nilai: ${rec.nilaiAkhir.toFixed(1)} - ${rec.predikat})`]
  ];
  meta.forEach(([k, v]) => {
    doc.setFont("helvetica", "bold");
    doc.text(k, 14, y);
    doc.setFont("helvetica", "normal");
    doc.text(v, 55, y);
    y += 5.5;
  });

  doc.autoTable({
    startY: y + 3,
    head: [["No", "Indikator Penilaian", "Skor (1-5)", "Keterangan"]],
    body: questions.map((qText, i) => {
      const val = rec.jawaban[i] || 0;
      return [i + 1, qText, val, SCALE_LABELS[val - 1] || "-"];
    }),
    theme: "grid",
    headStyles: { fillColor: [15, 118, 110], fontSize: 8.5 },
    bodyStyles: { fontSize: 8 },
    columnStyles: {
      0: { cellWidth: 10, halign: "center" },
      2: { cellWidth: 20, halign: "center", fontStyle: "bold" },
      3: { cellWidth: 28 }
    }
  });

  const finalY = doc.lastAutoTable.finalY + 8;
  doc.setFont("helvetica", "bold");
  doc.text("Catatan Penilai:", 14, finalY);
  doc.setFont("helvetica", "normal");
  doc.text(rec.catatan || "-", 14, finalY + 5, { maxWidth: 180 });

  doc.save(`Penilaian_${rec.nama.replace(/\s+/g, "_")}.pdf`);
}