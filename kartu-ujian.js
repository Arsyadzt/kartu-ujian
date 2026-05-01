document.addEventListener('DOMContentLoaded', function () {
    const STORAGE_KEY = 'examCardAppState';

    const state = {
        sekolah: {
            nama: 'SMP NEGERI 1 CONTOH',
            jenis: 'PENILAIAN AKHIR SEMESTER GANJIL',
            tahun: '2024/2025',
            kota: 'Contohkota',
            tanggalCetak: new Date().toISOString().slice(0,10),
            kepsek: 'NAMA KEPALA SEKOLAH, S.Pd., M.Pd.',
            nip: '197001011995121001',
            logo: ''
        },
        mapel: [
            "Bahasa Indonesia",
            "Matematika",
            "Bahasa Inggris",
            "Ilmu Pengetahuan Alam",
            "Ilmu Pengetahuan Sosial",
            "Pendidikan Kewarganegaraan",
            "Seni Budaya",
            "Pendidikan Jasmani",
            "Informatika",
            "Prakarya"
        ],
        jadwal: {}, // Diubah menjadi object, key adalah nama kelas
        siswa: [
            { nomorPeserta: '242509001', nisn: '0012345678', nis: '12345', nama: 'Budi Santoso', tempatLahir: 'Jakarta', tanggalLahir: '2009-05-10', jenisKelamin: 'Laki-laki', kelas: 'IX A', ruang: '01', foto: '' },
            { nomorPeserta: '242509002', nisn: '0098765432', nis: '12346', nama: 'Citra Lestari', tempatLahir: 'Bandung', tanggalLahir: '2009-08-15', jenisKelamin: 'Perempuan', kelas: 'IX B', ruang: '02', foto: '' },
            { nomorPeserta: '242509003', nisn: '0055566677', nis: '12347', nama: 'Dewi Anggraini', tempatLahir: 'Surabaya', tanggalLahir: '2009-03-20', jenisKelamin: 'Perempuan', kelas: 'IX A', ruang: '01', foto: '' },
            { nomorPeserta: '242509004', nisn: '0011223344', nis: '12348', nama: 'Eko Prasetyo', tempatLahir: 'Yogyakarta', tanggalLahir: '2009-11-01', jenisKelamin: 'Laki-laki', kelas: 'IX C', ruang: '03', foto: '' },
            { nomorPeserta: '242509005', nisn: '0022334455', nis: '12349', nama: 'Fitriani', tempatLahir: 'Medan', tanggalLahir: '2009-07-25', jenisKelamin: 'Perempuan', kelas: 'IX B', ruang: '02', foto: '' },
            { nomorPeserta: '242509006', nisn: '0033445566', nis: '12350', nama: 'Gilang Ramadhan', tempatLahir: 'Makassar', tanggalLahir: '2009-01-30', jenisKelamin: 'Laki-laki', kelas: 'IX C', ruang: '03', foto: '' },
            { nomorPeserta: '242509007', nisn: '0044556677', nis: '12351', nama: 'Herlina Wati', tempatLahir: 'Semarang', tanggalLahir: '2009-09-12', jenisKelamin: 'Perempuan', kelas: 'IX A', ruang: '01', foto: '' },
            { nomorPeserta: '242509008', nisn: '0055667788', nis: '12352', nama: 'Indra Kusuma', tempatLahir: 'Palembang', tanggalLahir: '2009-04-05', jenisKelamin: 'Laki-laki', kelas: 'IX D', ruang: '04', foto: '' },
            { nomorPeserta: '242509009', nisn: '0066778899', nis: '12353', nama: 'Joko Susilo', tempatLahir: 'Bekasi', tanggalLahir: '2009-12-18', jenisKelamin: 'Laki-laki', kelas: 'IX B', ruang: '02', foto: '' },
            { nomorPeserta: '242509010', nisn: '0077889900', nis: '12354', nama: 'Kartika Sari', tempatLahir: 'Denpasar', tanggalLahir: '2009-02-22', jenisKelamin: 'Perempuan', kelas: 'IX D', ruang: '04', foto: '' }
        ],
        // --- UI State (not persisted) ---
        mapelCurrentPage: 1,
        siswaCurrentPage: 1,
        siswaItemsPerPage: 5,
        siswaSearchQuery: '',
        siswaSortKey: 'default',
        siswaFilterKelas: 'all',
        pratinjauCurrentPage: 1,
        nomorMejaCurrentPage: 1,
        fotoPesertaCurrentPage: 1,
        selectedSiswaIndices: new Set(),
    };
    let siswaChart = null;
    const MAPEL_ITEMS_PER_PAGE = 5;

    // --- LOCAL STORAGE FUNCTIONS ---
    function saveState() {
        try {
            const dataToSave = {
                sekolah: state.sekolah,
                mapel: state.mapel,
                jadwal: state.jadwal,
                siswa: state.siswa
            };
            localStorage.setItem(STORAGE_KEY, JSON.stringify(dataToSave));
        } catch (e) {
            console.error("Error saving state to localStorage", e);
            showCustomAlert('error', 'Gagal Menyimpan', 'Tidak dapat menyimpan data ke penyimpanan lokal. Perubahan mungkin tidak akan tersimpan.');
        }
    }

    function loadState() {
        try {
            const savedStateJSON = localStorage.getItem(STORAGE_KEY);
            if (savedStateJSON) {
                const savedData = JSON.parse(savedStateJSON);
                // Merge saved data, ensuring we don't overwrite with null/undefined if structure changed
                if (savedData.sekolah) state.sekolah = savedData.sekolah;
                if (savedData.mapel) state.mapel = savedData.mapel;
                if (savedData.jadwal) state.jadwal = savedData.jadwal;
                if (savedData.siswa) state.siswa = savedData.siswa;
            }
        } catch (e) {
            console.error("Error loading state from localStorage", e);
             showCustomAlert('error', 'Gagal Memuat Data', 'Data yang tersimpan sebelumnya rusak dan tidak dapat dimuat.');
        }
    }

    const ICONS = {
        edit: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M17 3a2.828 2.828 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5L17 3z"></path></svg>`,
        delete: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path><line x1="10" y1="11" x2="10" y2="17"></line><line x1="14" y1="11" x2="14" y2="17"></line></svg>`,
        settings: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="3"></circle><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06-.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z"></path></svg>`,
        plus: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="12" y1="5" x2="12" y2="19"></line><line x1="5" y1="12" x2="19" y2="12"></line></svg>`,
        ok: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path><polyline points="22 4 12 14.01 9 11.01"></polyline></svg>`,
        cancel: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"></circle><line x1="15" y1="9" x2="9" y2="15"></line><line x1="9" y1="9" x2="15" y2="15"></line></svg>`,
        confirm: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"></polyline></svg>`,
    };

    // --- DOM Elements ---
    const body = document.body;
    const mainContent = document.querySelector('main');
    const sidebarToggleBtn = document.getElementById('sidebar-toggle');
    const navButtons = document.querySelectorAll('.nav-btn');
    const pages = document.querySelectorAll('main section');
    const nav = document.querySelector('nav');
    
    // Mobile Nav elements
    const mobileMenuToggle = document.getElementById('mobile-menu-toggle');
    const mobileMenuClose = document.getElementById('mobile-menu-close');
    
    // Header & Footer elements
    const headerLogo = document.getElementById('header-logo');
    const headerSchoolName = document.getElementById('header-school-name');
    const footerLogo = document.getElementById('footer-logo');
    const favicon = document.getElementById('favicon');

    // Sekolah elements
    const btnEditSekolah = document.getElementById('btn-edit-sekolah');
    const sekolahModal = document.getElementById('sekolah-modal');
    const btnCloseSekolahModal = document.getElementById('btn-close-sekolah-modal');
    const btnCancelSekolahModal = document.getElementById('btn-cancel-sekolah-modal');
    const btnSaveSekolah = document.getElementById('btn-save-sekolah');
    const sekolahLogoInput = document.getElementById('sekolah-logo');
    const logoPreview = document.getElementById('logo-preview');
    const LOGO_PLACEHOLDER = `data:image/svg+xml,%3csvg xmlns='http://www.w3.org/2000/svg' width='100' height='100' viewBox='0 0 24 24' fill='none' stroke='%23adb5bd' stroke-width='1' stroke-linecap='round' stroke-linejoin='round'%3e%3cpath d='M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z'%3e%3c/path%3e%3cpolyline points='9 22 9 12 15 12 15 22'%3e%3c/polyline%3e%3c/svg%3e`;
    
    // Mapel elements
    const btnTambahMapel = document.getElementById('btn-tambah-mapel');
    const inputMapelBaru = document.getElementById('input-mapel-baru');
    const daftarMapelContainer = document.getElementById('daftar-mapel-container');
    const mapelPaginationControls = document.getElementById('mapel-pagination-controls');
    
    // Mapel Edit Modal elements
    const mapelEditModal = document.getElementById('mapel-edit-modal');
    const btnCloseMapelEditModal = document.getElementById('btn-close-mapel-edit-modal');
    const btnCancelMapelEditModal = document.getElementById('btn-cancel-mapel-edit-modal');
    const btnSaveMapelEdit = document.getElementById('btn-save-mapel-edit');
    const mapelEditNamaInput = document.getElementById('mapel-edit-nama');
    const mapelEditIndexInput = document.getElementById('mapel-edit-index');

    // Siswa elements
    const btnInputSiswaBaru = document.getElementById('btn-input-siswa-baru');
    const btnImportSiswa = document.getElementById('btn-import-siswa');
    const btnExportSiswa = document.getElementById('btn-export-siswa');
    const daftarSiswaContainer = document.getElementById('daftar-siswa-container');
    const siswaPaginationControls = document.getElementById('siswa-pagination-controls');
    const searchSiswaInput = document.getElementById('search-siswa-input');
    const clearSearchBtn = document.getElementById('clear-search-btn');
    const itemsPerPageSelect = document.getElementById('items-per-page-select');
    const sortSiswaSelect = document.getElementById('sort-siswa-select');
    const filterKelasSelect = document.getElementById('filter-kelas-select');
    const bulkActionsContainer = document.getElementById('bulk-actions-container');
    const btnPrintSelected = document.getElementById('btn-print-selected');
    const btnDeleteSelected = document.getElementById('btn-delete-selected');

    // Siswa Modal elements
    const siswaModal = document.getElementById('siswa-modal');
    const siswaModalTitle = document.getElementById('siswa-modal-title');
    const formSiswa = document.getElementById('form-siswa');
    const btnCloseModal = document.getElementById('btn-close-modal');
    const btnCancelModal = document.getElementById('btn-cancel-modal');
    const btnSaveSiswa = document.getElementById('btn-save-siswa');
    const siswaFotoInput = document.getElementById('siswa-foto');
    const fotoPreview = document.getElementById('foto-preview');
    const FOTO_PLACEHOLDER = `data:image/svg+xml,%3csvg xmlns='http://www.w3.org/2000/svg' width='100' height='133' viewBox='0 0 24 24' fill='none' stroke='%23adb5bd' stroke-width='1' stroke-linecap='round' stroke-linejoin='round'%3e%3cpath d='M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2'%3e%3c/path%3e%3ccircle cx='12' cy='7' r='4'%3e%3c/circle%3e%3c/svg%3e`;

    // Siswa Import Modal elements
    const importModal = document.getElementById('import-modal');
    const btnCloseImportModal = document.getElementById('btn-close-import-modal');
    const btnCancelImportModal = document.getElementById('btn-cancel-import-modal');
    const btnDownloadTemplate = document.getElementById('btn-download-template');
    const importCsvFileInput = document.getElementById('import-csv-file-input');
    const btnConfirmImport = document.getElementById('btn-confirm-import');

    // Jadwal elements
    const jadwalKelasContainer = document.getElementById('jadwal-kelas-container');
    const jadwalModal = document.getElementById('jadwal-modal');
    const jadwalModalTitle = document.getElementById('jadwal-modal-title');
    const btnCloseJadwalModal = document.getElementById('btn-close-jadwal-modal');
    const btnCancelJadwalModal = document.getElementById('btn-cancel-jadwal-modal');
    const btnSaveJadwal = document.getElementById('btn-save-jadwal');
    const btnTambahHari = document.getElementById('btn-tambah-hari');
    const jadwalInputRows = document.getElementById('jadwal-input-rows');

    // Pratinjau & Cetak elements
    const pratinjauKelasFilter = document.getElementById('pratinjau-kelas-filter');
    const btnPrintPratinjau = document.getElementById('btn-print-pratinjau');

    // Nomor Meja elements
    const nomorMejaKelasFilter = document.getElementById('nomor-meja-kelas-filter');
    const btnPrintNomorMeja = document.getElementById('btn-print-nomor-meja');
    
    // Foto Peserta elements
    const fotoPesertaKelasFilter = document.getElementById('foto-peserta-kelas-filter');
    const btnPrintFotoPeserta = document.getElementById('btn-print-foto-peserta');

    // Backup & Restore elements
    const btnBackupData = document.getElementById('btn-backup-data');
    const btnRestoreData = document.getElementById('btn-restore-data');
    const restoreFileInput = document.getElementById('restore-file-input');
    const btnResetApp = document.getElementById('btn-reset-app');

    // --- CUSTOM ALERT ---
    const alertBackdrop = document.getElementById('custom-alert-backdrop');
    const alertModal = document.getElementById('custom-alert-modal');
    const alertIcon = document.getElementById('custom-alert-icon');
    const alertTitle = document.getElementById('custom-alert-title');
    const alertMessage = document.getElementById('custom-alert-message');
    const alertButtons = document.getElementById('custom-alert-buttons');

    const icons = {
        success: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path><polyline points="22 4 12 14.01 9 11.01"></polyline></svg>`,
        error: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"></circle><line x1="12" y1="8" x2="12" y2="12"></line><line x1="12" y1="16" x2="12.01" y2="16"></line></svg>`,
        warning: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"></path><line x1="12" y1="9" x2="12" y2="13"></line><line x1="12" y1="17" x2="12.01" y2="17"></line></svg>`,
        confirm: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"></circle><line x1="9" y1="12" x2="15" y2="12"></line><line x1="12" y1="9" x2="12" y2="15"></line></svg>`
    };

    function showCustomAlert(type, title, message) {
        alertModal.className = 'custom-alert-modal ' + type;
        alertIcon.innerHTML = icons[type];
        alertTitle.textContent = title;
        alertMessage.textContent = message;
        alertButtons.innerHTML = `<button class="btn btn-primary">${ICONS.ok}<span>OK</span></button>`;
        
        alertBackdrop.classList.remove('hidden');
        setTimeout(() => alertBackdrop.classList.add('visible'), 10);
        
        alertButtons.querySelector('button').onclick = () => hideCustomAlert();
    }

    function showCustomConfirm(title, message, confirmText = 'Ya, Hapus', cancelText = 'Batal') {
        return new Promise(resolve => {
            alertModal.className = 'custom-alert-modal confirm';
            alertIcon.innerHTML = icons.warning;
            alertTitle.textContent = title;
            alertMessage.textContent = message;
            alertButtons.innerHTML = `
                <button class="btn btn-secondary">${ICONS.cancel}<span>${cancelText}</span></button>
                <button class="btn btn-confirm-primary">${ICONS.confirm}<span>${confirmText}</span></button>
            `;
            
            alertBackdrop.classList.remove('hidden');
            setTimeout(() => alertBackdrop.classList.add('visible'), 10);
            
            const [cancelBtn, confirmBtn] = alertButtons.querySelectorAll('button');
            
            confirmBtn.onclick = () => {
                hideCustomAlert();
                resolve(true);
            };
            cancelBtn.onclick = () => {
                hideCustomAlert();
                resolve(false);
            };
        });
    }

    function hideCustomAlert() {
        alertBackdrop.classList.remove('visible');
        setTimeout(() => alertBackdrop.classList.add('hidden'), 200);
    }

    // --- Mobile Navigation ---
    function openMobileNav() {
        body.classList.add('mobile-nav-open');
        mobileMenuToggle.setAttribute('aria-expanded', 'true');
    }
    function closeMobileNav() {
        body.classList.remove('mobile-nav-open');
        mobileMenuToggle.setAttribute('aria-expanded', 'false');
    }


    // --- Page Navigation ---
    function showPage(pageId) {
        pages.forEach(p => p.classList.remove('active'));
        navButtons.forEach(b => b.classList.remove('active'));

        document.getElementById(pageId).classList.add('active');
        document.getElementById(pageId.replace('page-', 'btn-')).classList.add('active');
        
        if (pageId === 'page-dashboard') {
            renderDashboard();
        }
        if (pageId === 'page-jadwal') {
            renderJadwalPage();
        }
        if (pageId === 'page-pratinjau') {
            renderPratinjauControls();
        }
        if (pageId === 'page-nomor-meja') {
            renderNomorMejaControls();
        }
        if (pageId === 'page-foto-peserta') {
            renderFotoPesertaControls();
        }
    }
    
    navButtons.forEach(button => {
        button.addEventListener('click', () => {
            const pageId = button.id.replace('btn-', 'page-');
            showPage(pageId);
        });
    });

    // --- DASHBOARD FUNCTIONS ---
    function renderDashboard() {
        // 1. Calculate stats
        const totalSiswa = state.siswa.length;
        const totalMapel = state.mapel.length;
        const totalJadwal = Object.values(state.jadwal).filter(j => j.length > 0).length;

        // 2. Update DOM for stat cards
        document.getElementById('stat-total-siswa').textContent = totalSiswa;
        document.getElementById('stat-total-mapel').textContent = totalMapel;
        document.getElementById('stat-total-jadwal').textContent = totalJadwal;
        document.getElementById('stat-total-kartu').textContent = totalSiswa;
        document.getElementById('stat-total-nomor-meja').textContent = totalSiswa;
        document.getElementById('stat-total-foto-peserta').textContent = totalSiswa;

        // 3. Prepare chart data
        const kelasCounts = state.siswa.reduce((acc, siswa) => {
            const kelas = siswa.kelas || 'Tanpa Kelas';
            acc[kelas] = (acc[kelas] || 0) + 1;
            return acc;
        }, {});

        const sortedKelas = Object.keys(kelasCounts).sort();
        const chartLabels = sortedKelas;
        const chartData = sortedKelas.map(kelas => kelasCounts[kelas]);
        
        // 4. Render chart
        const ctx = document.getElementById('siswaPerKelasChart').getContext('2d');
        if (siswaChart) {
            siswaChart.destroy();
        }
        
        siswaChart = new Chart(ctx, {
            type: 'line',
            data: {
                labels: chartLabels,
                datasets: [{
                    label: 'Jumlah Siswa',
                    data: chartData,
                    backgroundColor: 'rgba(0, 150, 136, 0.1)',
                    borderColor: 'rgba(0, 150, 136, 1)',
                    borderWidth: 2,
                    fill: true,
                    tension: 0.4
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                scales: {
                    y: {
                        beginAtZero: true,
                        ticks: {
                            stepSize: 1
                        }
                    }
                },
                plugins: {
                    legend: {
                        display: false
                    }
                }
            }
        });
    }

    // --- SHARED UI FUNCTIONS ---
    function updateSharedUI() {
        const logoSrc = state.sekolah.logo || LOGO_PLACEHOLDER;
        // Header
        headerLogo.src = logoSrc;
        headerSchoolName.textContent = state.sekolah.nama || 'Identitas Sekolah Belum Diatur';

        // Favicon
        if (state.sekolah.logo) {
            favicon.href = state.sekolah.logo;
        } else {
            favicon.href = "data:image/svg+xml,%3csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 26 26'%3e%3ccircle cx='12' cy='12' r='12' fill='%23F97316'/%3e%3cpath d='M8 7V3m8 4V3M7 11h10M5 21V7a2 2 0 012-2h10a2 2 0 012 2v14a2 2 0 01-2 2H7a2 2 0 01-2-2z' stroke='white' stroke-width='2' fill='none' stroke-linecap='round'/%3e%3c/svg%3e";
        }
    }
    
    // --- SEKOLAH FUNCTIONS ---
    function renderSekolahSummary() {
        const container = document.getElementById('sekolah-summary-container');
        const s = state.sekolah;
        const logoSrc = s.logo || LOGO_PLACEHOLDER;

        const summaryItems = [
            { label: 'Nama Sekolah', value: s.nama },
            { label: 'Jenis Ujian', value: s.jenis },
            { label: 'Tahun Ajaran', value: s.tahun },
            { label: 'Kepala Sekolah', value: s.kepsek },
            { label: 'NIP', value: s.nip },
            { label: 'Kota TTD', value: s.kota },
            { label: 'Tgl. Cetak', value: formatSimpleDate(s.tanggalCetak) },
        ];

        container.innerHTML = `
            <div class="summary-with-logo">
                <div class="summary-logo-container">
                    <img src="${logoSrc}" alt="Logo Sekolah">
                </div>
                <div class="summary-details">
                    ${summaryItems.map(item => `
                        <div class="summary-item">
                            <span class="summary-label">${item.label}</span>
                            <span class="summary-colon">:</span>
                            <span class="summary-value">${item.value || '-'}</span>
                        </div>
                    `).join('')}
                </div>
            </div>
        `;
    }

    function openSekolahModal() {
        const s = state.sekolah;
        document.getElementById('nama-sekolah').value = s.nama || '';
        document.getElementById('jenis-ujian').value = s.jenis || '';
        document.getElementById('tahun-ajaran').value = s.tahun || '';
        document.getElementById('kota-ttd').value = s.kota || '';
        document.getElementById('tanggal-cetak').value = s.tanggalCetak || '';
        document.getElementById('kepala-sekolah').value = s.kepsek || '';
        document.getElementById('nip-kepsek').value = s.nip || '';
        logoPreview.src = s.logo || LOGO_PLACEHOLDER;
        logoPreview.alt = s.logo ? 'Logo Sekolah' : 'Placeholder Logo';
        sekolahModal.classList.remove('hidden');
    }

    function closeSekolahModal() {
        sekolahModal.classList.add('hidden');
    }

    function saveSekolah() {
        state.sekolah.nama = document.getElementById('nama-sekolah').value.toUpperCase().trim();
        state.sekolah.jenis = document.getElementById('jenis-ujian').value.toUpperCase().trim();
        state.sekolah.tahun = document.getElementById('tahun-ajaran').value.trim();
        state.sekolah.kota = document.getElementById('kota-ttd').value.trim();
        state.sekolah.tanggalCetak = document.getElementById('tanggal-cetak').value;
        state.sekolah.kepsek = document.getElementById('kepala-sekolah').value.trim();
        state.sekolah.nip = document.getElementById('nip-kepsek').value.trim();
        state.sekolah.logo = logoPreview.src.startsWith('data:image') ? logoPreview.src : state.sekolah.logo;
        
        saveState();
        updateSharedUI();
        renderSekolahSummary();
        renderPreview();
        closeSekolahModal();
        showCustomAlert('success', 'Berhasil', 'Data identitas sekolah berhasil disimpan.');
    }


    // --- MAPEL FUNCTIONS ---
    function updateMapelOptions(selectElement) {
        // If selectElement is provided, use it. Otherwise, query all.
        let elementsToUpdate = selectElement || document.querySelectorAll('.mapel-select');

        // Ensure we have an iterable list. If it's a single element, wrap it in an array.
        if (elementsToUpdate && !elementsToUpdate.forEach) {
            elementsToUpdate = [elementsToUpdate];
        }

        elementsToUpdate.forEach(select => {
            const selectedValue = select.value;
            select.innerHTML = '<option value="">-- Pilih Mapel --</option>';
            state.mapel.forEach(mapel => {
                const option = document.createElement('option');
                option.value = mapel;
                option.textContent = mapel;
                select.appendChild(option);
            });
            // Restore previous value if it's still a valid mapel
            if (state.mapel.includes(selectedValue)) {
                select.value = selectedValue;
            }
        });
    }

    function renderMapelList() {
        renderPaginatedList({
            container: daftarMapelContainer,
            paginationContainer: mapelPaginationControls,
            items: state.mapel,
            currentPage: state.mapelCurrentPage,
            itemsPerPage: MAPEL_ITEMS_PER_PAGE,
            renderItem: (mapel, itemIndex) => `
                <td data-label="No.">${itemIndex + 1}.</td>
                <td data-label="Nama Mata Pelajaran">${mapel}</td>
                <td style="width:150px;" data-label="Aksi">
                    <button class="btn-edit" data-index="${itemIndex}"><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path></svg><span> Edit</span></button>
                    <button class="btn-delete" data-index="${itemIndex}">${ICONS.delete}<span> Hapus</span></button>
                </td>
            `,
            headers: ['No.', 'Nama Mata Pelajaran', 'Aksi'],
            emptyMessage: 'Belum ada mata pelajaran yang ditambahkan.',
            listName: 'mata pelajaran',
            pageChangeCallback: (newPage) => {
                state.mapelCurrentPage = newPage;
                renderMapelList();
            }
        });
    }

    // --- MAPEL EDIT MODAL FUNCTIONS ---
    function openMapelEditModal(index) {
        const mapelName = state.mapel[index];
        mapelEditIndexInput.value = index;
        mapelEditNamaInput.value = mapelName;
        mapelEditModal.classList.remove('hidden');
        mapelEditNamaInput.focus();
    }

    function closeMapelEditModal() {
        mapelEditModal.classList.add('hidden');
    }

    function saveMapelEdit() {
        const index = parseInt(mapelEditIndexInput.value, 10);
        const newName = mapelEditNamaInput.value.trim();
        const oldName = state.mapel[index];

        if (!newName) {
            showCustomAlert('warning', 'Input Kosong', 'Nama mata pelajaran tidak boleh kosong.');
            return;
        }

        // Check for duplicates, excluding the current item being edited
        const isDuplicate = state.mapel.some((mapel, i) =>
            mapel.toLowerCase() === newName.toLowerCase() && i !== index
        );

        if (isDuplicate) {
            showCustomAlert('error', 'Gagal Memperbarui', 'Mata pelajaran dengan nama tersebut sudah ada.');
            return;
        }

        state.mapel[index] = newName;
        state.mapel.sort(); // Re-sort after editing
        saveState();
        renderMapelList();
        updateMapelOptions();
        closeMapelEditModal();
        showCustomAlert('success', 'Berhasil', `Nama mata pelajaran "${oldName}" telah diperbarui menjadi "${newName}".`);
    }

    // --- JADWAL FUNCTIONS ---
    function renderJadwalPage() {
        const uniqueKelas = [...new Set(state.siswa.map(s => s.kelas.trim()).filter(Boolean))].sort();
        jadwalKelasContainer.innerHTML = '';

        if (uniqueKelas.length === 0) {
            jadwalKelasContainer.innerHTML = `<p style="color: #6c757d; text-align: center; grid-column: 1 / -1;">Belum ada data siswa. Silakan tambahkan data siswa terlebih dahulu untuk mengatur jadwal.</p>`;
            return;
        }

        uniqueKelas.forEach(kelas => {
            const jadwalKelas = state.jadwal[kelas] || [];
            const jadwalInfo = jadwalKelas.length > 0 ? `${jadwalKelas.length} hari ujian telah diatur.` : 'Jadwal belum diatur.';
            const card = `
                <div class="jadwal-kelas-card">
                    <div>
                        <h3>Kelas ${kelas}</h3>
                        <p>${jadwalInfo}</p>
                    </div>
                    <button class="btn btn-primary btn-atur-jadwal" data-kelas="${kelas}">${ICONS.settings}<span>Atur Jadwal</span></button>
                </div>
            `;
            jadwalKelasContainer.innerHTML += card;
        });
    }

    function createMapelInputItem(data = { nama: '', jamMulai: '07:30', jamSelesai: '09:30' }) {
        const container = document.createElement('div');
        container.className = 'mapel-input-item';
        container.innerHTML = `
            <select class="mapel-select"></select>
            <input type="time" class="jam-mulai-input" value="${data.jamMulai || '07:30'}">
            <input type="time" class="jam-selesai-input" value="${data.jamSelesai || '09:30'}">
            <button class="btn-hapus-mapel" title="Hapus Mapel">&times;</button>
        `;
        const select = container.querySelector('select');
        updateMapelOptions(select);
        if (data.nama) {
            select.value = data.nama;
        }
        return container;
    }


    function addJadwalRow(data = { tanggal: '', mapel: [] }) {
        const card = document.createElement('div');
        card.className = 'jadwal-day-card';
        card.innerHTML = `
            <div class="jadwal-card-header">
                <div class="jadwal-date-group">
                    <label>Tanggal Ujian:</label>
                    <input type="date" class="jadwal-tanggal" value="${data.tanggal || ''}">
                </div>
                <button class="btn-hapus-hari">${ICONS.delete}<span>Hapus Hari</span></button>
            </div>
            <div class="jadwal-card-body">
                <div class="mapel-list-header">
                    <span>Mata Pelajaran</span>
                    <span>Jam Mulai</span>
                    <span>Jam Selesai</span>
                    <span></span>
                </div>
                <div class="mapel-inputs-container">
                </div>
                <button class="btn-add-mapel">${ICONS.plus}<span>Tambah Mata Pelajaran</span></button>
            </div>
        `;
        
        const mapelContainer = card.querySelector('.mapel-inputs-container');
        const mapelsToRender = data.mapel && data.mapel.length > 0 ? data.mapel : [{}];
        mapelsToRender.forEach(mapelData => {
            mapelContainer.appendChild(createMapelInputItem(mapelData));
        });

        jadwalInputRows.appendChild(card);
    }
    
    function openJadwalModal(kelas) {
        jadwalModal.dataset.kelas = kelas;
        jadwalModalTitle.textContent = `Atur Jadwal Ujian untuk Kelas ${kelas}`;
        jadwalInputRows.innerHTML = '';

        const jadwalUntukKelas = state.jadwal[kelas] || [];
        if (jadwalUntukKelas.length > 0) {
            jadwalUntukKelas.forEach(hari => addJadwalRow(hari));
        } else {
            addJadwalRow(); // Add one empty row to start
        }
        
        jadwalModal.classList.remove('hidden');
    }

    function closeJadwalModal() {
        jadwalModal.classList.add('hidden');
        jadwalModal.dataset.kelas = '';
    }

    function saveJadwal() {
        const kelas = jadwalModal.dataset.kelas;
        if (!kelas) return;
        
        const newJadwal = [];
        const rows = jadwalInputRows.querySelectorAll('.jadwal-day-card');
        rows.forEach(row => {
            const tanggal = row.querySelector('.jadwal-tanggal').value;
            if (tanggal) { // Only save if date is specified
                const mapelItems = row.querySelectorAll('.mapel-input-item');
                const mapel = Array.from(mapelItems).map(item => {
                    const nama = item.querySelector('.mapel-select').value;
                    const jamMulai = item.querySelector('.jam-mulai-input').value;
                    const jamSelesai = item.querySelector('.jam-selesai-input').value;
                    return { nama, jamMulai, jamSelesai };
                }).filter(m => m.nama); // only include if a mapel is selected
                
                if (mapel.length > 0) {
                     newJadwal.push({ tanggal, mapel });
                }
            }
        });

        state.jadwal[kelas] = newJadwal;
        saveState();
        closeJadwalModal();
        renderJadwalPage();
        renderPreview();
        renderDashboard();
        showCustomAlert('success', 'Berhasil', `Jadwal ujian untuk kelas ${kelas} berhasil disimpan.`);
    }


    // --- SISWA FUNCTIONS ---
    function updateBulkActionButtonsState() {
        const selectedCount = state.selectedSiswaIndices.size;
        if (selectedCount > 0) {
            bulkActionsContainer.classList.remove('hidden');
            btnPrintSelected.querySelector('span').textContent = `Cetak Terpilih (${selectedCount})`;
            btnDeleteSelected.querySelector('span').textContent = `Hapus Terpilih (${selectedCount})`;
        } else {
            bulkActionsContainer.classList.add('hidden');
        }
    }

    function renderKelasFilterOptions() {
        const uniqueKelas = [...new Set(state.siswa.map(s => s.kelas.trim()).filter(Boolean))].sort();
        
        // Target all class filter dropdowns
        const filterSelects = [filterKelasSelect, pratinjauKelasFilter, nomorMejaKelasFilter, fotoPesertaKelasFilter];

        filterSelects.forEach(select => {
            const currentFilter = select.value;
            select.innerHTML = '<option value="all">Semua Kelas</option>'; // Reset
            
            uniqueKelas.forEach(kelas => {
                const option = document.createElement('option');
                option.value = kelas;
                option.textContent = `Kelas ${kelas}`;
                select.appendChild(option);
            });

            // Restore selection if it still exists
            if (uniqueKelas.includes(currentFilter) || currentFilter === 'all') {
                select.value = currentFilter;
            } else {
                select.value = 'all';
                // Also update the corresponding state variable if it's the main siswa filter
                if (select === filterKelasSelect) {
                    state.siswaFilterKelas = 'all';
                }
            }
        });
    }


    function getFilteredAndSortedSiswa() {
        const query = state.siswaSearchQuery.toLowerCase().trim();
        const filterKelas = state.siswaFilterKelas;
        let filteredSiswa = state.siswa.map((s, i) => ({ ...s, originalIndex: i }));

        // 1. Filter by Class
        if (filterKelas !== 'all') {
            filteredSiswa = filteredSiswa.filter(studentWithIndex =>
                (studentWithIndex.kelas || '') === filterKelas
            );
        }

        // 2. Filter by Search Query
        if (query) {
            filteredSiswa = filteredSiswa.filter(studentWithIndex =>
                (studentWithIndex.nama || '').toLowerCase().includes(query) ||
                (studentWithIndex.nomorPeserta || '').toLowerCase().includes(query) ||
                (studentWithIndex.nis || '').toLowerCase().includes(query) ||
                (studentWithIndex.nisn || '').toLowerCase().includes(query)
            );
        }

        // 3. Sort
        const sortKey = state.siswaSortKey;
        if (sortKey !== 'default') {
            const [key, direction] = sortKey.split('-');
            
            filteredSiswa.sort((a, b) => {
                const valA = a[key] || '';
                const valB = b[key] || '';

                if (direction === 'asc') {
                    return valA.localeCompare(valB, undefined, { numeric: true });
                } else {
                    return valB.localeCompare(valA, undefined, { numeric: true });
                }
            });
        }
        
        return filteredSiswa;
    }

    function openSiswaModal(index = null) {
        formSiswa.reset();
        fotoPreview.src = FOTO_PLACEHOLDER;
        fotoPreview.alt = 'Pratinjau Foto 3x4';
        document.getElementById('siswa-index').value = '';
        
        // Find the actual student from the main state array using the original index
        const studentToEdit = (index !== null) ? state.siswa[index] : null;

        if (studentToEdit) {
            siswaModalTitle.textContent = 'Edit Data Siswa';
            document.getElementById('siswa-index').value = index;
            document.getElementById('siswa-nomor-peserta').value = studentToEdit.nomorPeserta || '';
            document.getElementById('siswa-nama').value = studentToEdit.nama || '';
            document.getElementById('siswa-tempat-lahir').value = studentToEdit.tempatLahir || '';
            document.getElementById('siswa-tanggal-lahir').value = studentToEdit.tanggalLahir || '';
            document.getElementById('siswa-jenis-kelamin').value = studentToEdit.jenisKelamin || 'Laki-laki';
            document.getElementById('siswa-nis').value = studentToEdit.nis || '';
            document.getElementById('siswa-nisn').value = studentToEdit.nisn || '';
            document.getElementById('siswa-kelas').value = studentToEdit.kelas || '';
            document.getElementById('siswa-ruang').value = studentToEdit.ruang || '';
            if (studentToEdit.foto) {
                fotoPreview.src = studentToEdit.foto;
                fotoPreview.alt = "Foto Siswa";
            }
        } else {
            siswaModalTitle.textContent = 'Input Data Siswa Baru';
        }
        siswaModal.classList.remove('hidden');
    }

    function closeSiswaModal() {
        siswaModal.classList.add('hidden');
        fotoPreview.src = FOTO_PLACEHOLDER;
        fotoPreview.alt = 'Pratinjau Foto 3x4';
        siswaFotoInput.value = ''; // Clear file selection
    }

    function saveSiswa() {
        const index = document.getElementById('siswa-index').value;
        const fotoSrc = fotoPreview.src;
        const existingSiswa = (index !== '') ? state.siswa[parseInt(index, 10)] : {};

        const siswaData = {
            nomorPeserta: document.getElementById('siswa-nomor-peserta').value.trim(),
            nama: document.getElementById('siswa-nama').value.trim(),
            tempatLahir: document.getElementById('siswa-tempat-lahir').value.trim(),
            tanggalLahir: document.getElementById('siswa-tanggal-lahir').value,
            jenisKelamin: document.getElementById('siswa-jenis-kelamin').value,
            nis: document.getElementById('siswa-nis').value.trim(),
            nisn: document.getElementById('siswa-nisn').value.trim(),
            kelas: document.getElementById('siswa-kelas').value.trim(),
            ruang: document.getElementById('siswa-ruang').value.trim(),
            foto: (fotoSrc.startsWith('data:image') && fotoSrc !== FOTO_PLACEHOLDER) ? fotoSrc : (existingSiswa.foto || ''),
        };

        if (!siswaData.nomorPeserta || !siswaData.nama) {
            showCustomAlert('error', 'Input Tidak Valid', 'Nomor Peserta dan Nama Lengkap wajib diisi.');
            return;
        }
        
        const isEditing = index !== '';
        if (isEditing) { // Edit existing
            state.siswa[parseInt(index, 10)] = siswaData;
        } else { // Add new
            state.siswa.push(siswaData);
            if (state.siswaItemsPerPage !== 'all') {
                const totalPages = Math.ceil(getFilteredAndSortedSiswa().length / state.siswaItemsPerPage);
                state.siswaCurrentPage = totalPages > 0 ? totalPages : 1;
            }
        }
        saveState();
        renderSiswaPage();
        renderJadwalPage();
        renderPratinjauControls();
        renderNomorMejaControls();
        renderFotoPesertaControls();
        renderDashboard();
        closeSiswaModal();
        showCustomAlert('success', 'Berhasil', `Data siswa ${isEditing ? 'telah diperbarui' : 'baru telah disimpan'}.`);
    }
    
    function renderSiswaPage() {
        renderKelasFilterOptions();
        renderSiswaList();
    }

    function renderSiswaList() {
        daftarSiswaContainer.innerHTML = '';
        siswaPaginationControls.innerHTML = '';
        
        const filteredSiswa = getFilteredAndSortedSiswa();
        const itemsPerPage = state.siswaItemsPerPage === 'all' 
            ? filteredSiswa.length 
            : parseInt(state.siswaItemsPerPage, 10);

        if (filteredSiswa.length === 0) {
            const emptyMessage = state.siswaSearchQuery ? 'Tidak ada siswa yang cocok dengan kriteria pencarian.' : 'Belum ada data siswa. Silakan tambahkan melalui tombol "Input Siswa Baru" atau "Import CSV".';
            daftarSiswaContainer.innerHTML = `<p style="color: #6c757d; text-align: center;">${emptyMessage}</p>`;
            updateBulkActionButtonsState();
            return;
        }

        const totalPages = state.siswaItemsPerPage === 'all' ? 1 : Math.ceil(filteredSiswa.length / itemsPerPage);
        if (state.siswaCurrentPage > totalPages) {
            state.siswaCurrentPage = totalPages > 0 ? totalPages : 1;
        }
        
        const startIndex = (state.siswaCurrentPage - 1) * itemsPerPage;
        const endIndex = startIndex + itemsPerPage;
        const itemsOnPage = filteredSiswa.slice(startIndex, endIndex);

        const visibleOriginalIndices = itemsOnPage.map(s => s.originalIndex);
        const areAllVisibleSelected = visibleOriginalIndices.length > 0 && visibleOriginalIndices.every(index => state.selectedSiswaIndices.has(index));

        const headers = ['No.', 'Nama', 'Jenis Kelamin', 'Kelas', 'No. Peserta', 'Ruang', 'Aksi'];

        const table = document.createElement('table');
        table.className = 'data-table';
        table.innerHTML = `
            <thead>
                <tr>
                    <th class="checkbox-col"><input type="checkbox" id="select-all-siswa-checkbox" ${areAllVisibleSelected ? 'checked' : ''}></th>
                    ${headers.map(h => `<th>${h}</th>`).join('')}
                </tr>
            </thead>
            <tbody>
                ${itemsOnPage.map((siswa, index) => {
                    const itemIndexInFullList = startIndex + index;
                    const isSelected = state.selectedSiswaIndices.has(siswa.originalIndex);
                    return `
                        <tr class="${isSelected ? 'selected' : ''}" data-id="${siswa.originalIndex}">
                            <td class="checkbox-col"><input type="checkbox" class="siswa-checkbox" data-index="${siswa.originalIndex}" ${isSelected ? 'checked' : ''}></td>
                            <td data-label="${headers[0]}">${itemIndexInFullList + 1}.</td>
							<td data-label="${headers[1]}">${siswa.nama}</td>
							<td data-label="${headers[2]}">${siswa.jenisKelamin}</td>
							<td data-label="${headers[3]}">${siswa.kelas}</td>
                            <td data-label="${headers[4]}">${siswa.nomorPeserta}</td>
                            <td data-label="${headers[5]}">${siswa.ruang}</td>
                            <td style="width:150px;" data-label="${headers[6]}">
                                <button class="btn-edit" data-index="${siswa.originalIndex}"><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path></svg><span> Edit</span></button>
                                <button class="btn-delete" data-index="${siswa.originalIndex}">${ICONS.delete}<span> Hapus</span></button>
                            </td>
                        </tr>
                    `;
                }).join('')}
            </tbody>
        `;
        daftarSiswaContainer.appendChild(table);

        let paginationHTML = '';
        if (filteredSiswa.length > 0) {
            paginationHTML += `<span>Total: ${filteredSiswa.length} siswa</span>`;
        }
        
        if (totalPages > 1) {
            const prevDisabled = state.siswaCurrentPage === 1 ? 'disabled' : '';
            const nextDisabled = state.siswaCurrentPage === totalPages ? 'disabled' : '';
            
            paginationHTML += `
                <div class="page-nav-group">
                    <span>Halaman ${state.siswaCurrentPage} dari ${totalPages}</span>
                    <button id="siswa-prev-page" class="btn-prev-page" ${prevDisabled}>Sebelumnya</button>
                    <button id="siswa-next-page" class="btn-next-page" ${nextDisabled}>Berikutnya</button>
                </div>
            `;
        }
        siswaPaginationControls.innerHTML = paginationHTML;
        
        if (totalPages > 1) {
            document.getElementById('siswa-prev-page').onclick = () => { state.siswaCurrentPage--; renderSiswaList(); };
            document.getElementById('siswa-next-page').onclick = () => { state.siswaCurrentPage++; renderSiswaList(); };
        }

        updateBulkActionButtonsState();
    }

    function exportSiswaCSV() {
        if (state.siswa.length === 0) {
            showCustomAlert('warning', 'Tidak Ada Data', 'Tidak ada data siswa untuk diexpor.');
            return;
        }
        // Foto tidak di-export karena format CSV tidak mendukung gambar
        const headers = "Nomor Peserta;NISN;NIS;Nama Lengkap;Tempat Lahir;Tanggal Lahir;Jenis Kelamin;Kelas;Ruang";
        let csvContent = `data:text/csv;charset=utf-8,${headers}\n`;
        state.siswa.forEach(siswa => {
            const row = [
                siswa.nomorPeserta, 
                siswa.nisn, 
                siswa.nis,
                siswa.nama, 
                siswa.tempatLahir, 
                siswa.tanggalLahir,
                siswa.jenisKelamin, 
                siswa.kelas, 
                siswa.ruang
            ].join(';');
            csvContent += row + "\n";
        });

        const encodedUri = encodeURI(csvContent);
        const link = document.createElement("a");
        link.setAttribute("href", encodedUri);
        link.setAttribute("download", "data_siswa.csv");
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    }
    
    function openImportModal() {
        importCsvFileInput.value = ''; // Clear previous selection
        importModal.classList.remove('hidden');
    }

    function closeImportModal() {
        importModal.classList.add('hidden');
    }
    
    function downloadCSVTemplate() {
        const headers = "Nomor Peserta;NISN;NIS;Nama Lengkap;Tempat Lahir;Tanggal Lahir;Jenis Kelamin;Kelas;Ruang";
        const exampleRow = "242509001;0012345678;12345;NAMA SISWA CONTOH;Contohkota;2010-01-15;Laki-laki;IX A;01";
        let csvContent = `data:text/csv;charset=utf-8,${headers}\n${exampleRow}\n`;

        const encodedUri = encodeURI(csvContent);
        const link = document.createElement("a");
        link.setAttribute("href", encodedUri);
        link.setAttribute("download", "template_import_siswa.csv");
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    }

    async function processImportedCSV(csvText) {
        const rows = csvText.split('\n').slice(1); // Skip header row
        
        const importedSiswa = [];
        rows.forEach(row => {
            if (row.trim() === '') return;
            const columns = row.split(';');
            const [nomorPeserta, nisn, nis, nama, tempatLahir, tanggalLahir, jenisKelamin, kelas, ruang] = columns.map(c => (c || '').trim());
            
            if (nomorPeserta && nama) {
                importedSiswa.push({ 
                    nomorPeserta, nisn, nis, nama, tempatLahir, tanggalLahir, jenisKelamin, kelas, ruang,
                    foto: '' // Foto tidak diimpor
                });
            }
        });

        if (importedSiswa.length > 0) {
            if (state.siswa.length > 0) {
                const confirmed = await showCustomConfirm(
                    'Konfirmasi Impor', 
                    'Data siswa sudah ada. Apakah Anda ingin mengganti semua data yang ada dengan data dari file impor?',
                    'Ya, Ganti Semua'
                );
                if (!confirmed) return;
            }
            state.siswa = importedSiswa;
            saveState();
            state.selectedSiswaIndices.clear();
            state.siswaCurrentPage = 1;
            renderSiswaPage();
            renderJadwalPage();
            renderPratinjauControls();
            renderNomorMejaControls();
            renderFotoPesertaControls();
            renderDashboard();
            showCustomAlert('success', 'Impor Berhasil', `${importedSiswa.length} data siswa berhasil diimpor.`);
            closeImportModal();
        } else {
            showCustomAlert('error', 'Impor Gagal', 'Tidak ada data valid yang ditemukan di file CSV. Pastikan formatnya benar dan menggunakan titik koma (;) sebagai pemisah.');
        }
    }
    
    // --- GENERIC RENDERER for TABLES ---
    function renderPaginatedList({ container, paginationContainer, items, currentPage, itemsPerPage, renderItem, headers, emptyMessage, pageChangeCallback, listName = 'item' }) {
        container.innerHTML = '';
        paginationContainer.innerHTML = '';

        if (items.length === 0) {
            container.innerHTML = `<p style="color: #6c757d; text-align: center;">${emptyMessage}</p>`;
            return;
        }

        const totalPages = Math.ceil(items.length / itemsPerPage);
        if (currentPage > totalPages) {
            currentPage = totalPages > 0 ? totalPages : 1;
            pageChangeCallback(currentPage);
            return;
        }
        
        const startIndex = (currentPage - 1) * itemsPerPage;
        const endIndex = startIndex + itemsPerPage;
        const itemsOnPage = items.slice(startIndex, endIndex);

        const table = document.createElement('table');
        table.className = 'data-table';
        table.innerHTML = `
            <thead>
                <tr>
                    ${headers.map(h => `<th>${h}</th>`).join('')}
                </tr>
            </thead>
            <tbody>
                ${itemsOnPage.map((item, index) => {
                    const itemIndexInFullList = startIndex + index;
                    return `
                        <tr>
                            ${renderItem(item, itemIndexInFullList)}
                        </tr>
                    `;
                }).join('')}
            </tbody>
        `;
        container.appendChild(table);
        
        let paginationHTML = '';
        if (items.length > 0) {
            paginationHTML += `<span>Total: ${items.length} ${listName}</span>`;
        }

        if (totalPages > 1) {
            const prevDisabled = currentPage === 1 ? 'disabled' : '';
            const nextDisabled = currentPage === totalPages ? 'disabled' : '';
            
            paginationHTML += `
                <div class="page-nav-group">
                    <span>Halaman ${currentPage} dari ${totalPages}</span>
                    <button class="btn-prev-page" ${prevDisabled}>Sebelumnya</button>
                    <button class="btn-next-page" ${nextDisabled}>Berikutnya</button>
                </div>
            `;
        }
        paginationContainer.innerHTML = paginationHTML;

        if (totalPages > 1) {
            paginationContainer.querySelector('.btn-prev-page').onclick = () => pageChangeCallback(currentPage - 1);
            paginationContainer.querySelector('.btn-next-page').onclick = () => pageChangeCallback(currentPage + 1);
        }
    }


    // --- UTILITY & HELPER FUNCTIONS ---
    function handleImageUpload(inputElement, previewElement, callback = null) {
        inputElement.addEventListener('change', function(event) {
            const file = event.target.files[0];
            if (file) {
                const reader = new FileReader();
                reader.onload = function(e) {
                    previewElement.src = e.target.result;
                    if (callback) callback(e.target.result);
                };
                reader.readAsDataURL(file);
            }
        });
    }
    function formatSimpleDate(dateString) {
        if (!dateString) return '-';
        const date = new Date(dateString + 'T00:00:00'); // Ensure it's parsed as local time
        const options = { day: '2-digit', month: 'long', year: 'numeric' };
        return date.toLocaleDateString('id-ID', options);
    }
    function getDayName(dateString) {
        if (!dateString) return '';
        const date = new Date(dateString + 'T00:00:00');
        const options = { weekday: 'long' };
        return date.toLocaleDateString('id-ID', options);
    }


    // --- PRATINJAU & CETAK ---
    function renderPratinjauControls() {
        renderKelasFilterOptions();
        renderPreview();
    }

    function renderPreview() {
        const pratinjauWrapper = document.getElementById('pratinjau-wrapper');
        const paginationContainer = document.getElementById('pratinjau-pagination-controls');
        const selectedKelas = pratinjauKelasFilter.value;

        pratinjauWrapper.innerHTML = '';
        paginationContainer.innerHTML = '';

        let siswaUntukPratinjau = [];
        if (selectedKelas === 'all') {
            siswaUntukPratinjau = state.siswa;
        } else {
            siswaUntukPratinjau = state.siswa.filter(s => s.kelas === selectedKelas);
        }

        // Update button text
        const btnPrintSpan = btnPrintPratinjau.querySelector('span');
        if (selectedKelas === 'all') {
            btnPrintSpan.textContent = `Cetak Semua Kartu (${state.siswa.length})`;
        } else {
            const count = siswaUntukPratinjau.length;
            btnPrintSpan.textContent = `Cetak Kelas ${selectedKelas} (${count})`;
        }

        if (siswaUntukPratinjau.length === 0) {
            pratinjauWrapper.innerHTML = `<p style="width: 100%; text-align:center; color: #6c757d;">Tidak ada siswa di kelas yang dipilih.</p>`;
            return;
        }

        // Pagination logic
        const ITEMS_PER_PAGE = 4; 
        const totalPages = Math.ceil(siswaUntukPratinjau.length / ITEMS_PER_PAGE);

        if (state.pratinjauCurrentPage > totalPages) {
            state.pratinjauCurrentPage = totalPages > 0 ? totalPages : 1;
        }
        
        const startIndex = (state.pratinjauCurrentPage - 1) * ITEMS_PER_PAGE;
        const endIndex = startIndex + ITEMS_PER_PAGE;
        const itemsOnPage = siswaUntukPratinjau.slice(startIndex, endIndex);

        // Render cards
        pratinjauWrapper.innerHTML = itemsOnPage.map(siswa => generateCardHTML(siswa, 'preview')).join('');
        
        // Render QR codes
        setTimeout(() => {
            itemsOnPage.forEach(siswa => {
                generateQRCodeForCard(siswa, 'preview');
            });
        }, 0);

        // Render pagination controls
        if (totalPages > 1) {
            const prevDisabled = state.pratinjauCurrentPage === 1 ? 'disabled' : '';
            const nextDisabled = state.pratinjauCurrentPage === totalPages ? 'disabled' : '';

            paginationContainer.innerHTML = `
                <button id="pratinjau-prev-page" class="btn-prev-page" ${prevDisabled}>Sebelumnya</button>
                <span>Halaman ${state.pratinjauCurrentPage} dari ${totalPages}</span>
                <button id="pratinjau-next-page" class="btn-next-page" ${nextDisabled}>Berikutnya</button>
            `;
            document.getElementById('pratinjau-prev-page').onclick = () => { 
                if (state.pratinjauCurrentPage > 1) {
                    state.pratinjauCurrentPage--; 
                    renderPreview(); 
                }
            };
            document.getElementById('pratinjau-next-page').onclick = () => { 
                if (state.pratinjauCurrentPage < totalPages) {
                    state.pratinjauCurrentPage++; 
                    renderPreview(); 
                }
            };
        }
    }

    function generateQRCodeForCard(siswa, context = 'preview') {
        if (typeof QRCode === 'undefined') {
            console.error('QRCode library is not loaded.');
            return;
        }
        const { sekolah } = state;
        const elementId = `${context}-qrcode-${siswa.nomorPeserta}`;
        const qrElement = document.getElementById(elementId);

        if (!qrElement) {
            console.warn(`QR element with ID ${elementId} not found.`);
            return;
        }

        qrElement.innerHTML = '';
        
        const qrText = `${sekolah.kepsek}\nNIP. ${sekolah.nip}`;
        const logoSrc = (sekolah.logo && sekolah.logo !== LOGO_PLACEHOLDER) ? sekolah.logo : undefined;

        const options = {
            text: qrText,
            width: 45,
            height: 45,
            colorDark: "#000000",
            colorLight: "#ffffff",
            correctLevel: QRCode.CorrectLevel.H,
            quietZone: 0,
            quietZoneColor: 'transparent',
        };

        if (logoSrc) {
            options.logo = logoSrc;
            options.logoWidth = 15;
            options.logoHeight = 15;
            options.logoBackgroundColor = '#ffffff';
            options.logoBackgroundTransparent = true;
        }
        
        try {
            new QRCode(qrElement, options);
        } catch (e) {
            console.error("QR Code generation failed for student " + siswa.nomorPeserta, e);
        }
    }

    function generateCardHTML(siswa, context = 'preview') {
        const { sekolah } = state;
        const jadwalSiswa = state.jadwal[siswa.kelas] || [];
        
        const minRows = 2;
        const maxRows = 16;
        let jadwalRowsHTML = '';
        let rowCount = 0;
        let nomorUrut = 1;

        if (jadwalSiswa.length > 0) {
            // Loop through each day in the schedule
            for (const hari of jadwalSiswa) {
                if (rowCount >= maxRows) break; // Stop if we've hit the max rows for the card

                const mapelsOnDay = hari.mapel;
                const dayClass = (nomorUrut % 2 === 0) ? 'day-even' : '';
                
                if (mapelsOnDay.length > 0) {
                    // Loop through each subject within that day
                    mapelsOnDay.forEach((mapel, index) => {
                        if (rowCount >= maxRows) return; // Stop if we hit the limit mid-day

                        if (index === 0) {
                            // This is the FIRST subject of the day.
                            // Create a row with rowspan for No and Date.
                            const rowspanValue = Math.min(mapelsOnDay.length, maxRows - rowCount);
                            
                            jadwalRowsHTML += `
                                <tr class="${dayClass}">
                                    <td rowspan="${rowspanValue}">${nomorUrut}.</td>
                                    <td rowspan="${rowspanValue}" style="text-align:left;">${getDayName(hari.tanggal)}, ${formatSimpleDate(hari.tanggal)}</td>
                                    <td style="text-align:center;">${mapel.jamMulai} - ${mapel.jamSelesai}</td>
                                    <td style="text-align:left;">${mapel.nama}</td>
                                    <td></td>
                                </tr>
                            `;
                            nomorUrut++;
                        } else {
                            // This is a SUBSEQUENT subject on the same day.
                            // Create a row WITHOUT No and Date.
                            jadwalRowsHTML += `
                                <tr class="${dayClass}">
                                    <td style="text-align:center;">${mapel.jamMulai} - ${mapel.jamSelesai}</td>
                                    <td style="text-align:left;">${mapel.nama}</td>
                                    <td></td>
                                </tr>
                            `;
                        }
                        rowCount++;
                    });
                }
            }
        }
        
        // Add empty rows if needed to reach the minimum
        while (rowCount < minRows) {
            jadwalRowsHTML += `<tr><td>&nbsp;</td><td></td><td></td><td></td><td></td></tr>`;
            rowCount++;
        }

        const watermarkHTML = (sekolah.logo && sekolah.logo !== LOGO_PLACEHOLDER)
            ? `<div class="kartu-watermark"><img src="${sekolah.logo}" alt="Watermark"></div>`
            : '';

        return `
            <div class="kartu-ujian">
                ${watermarkHTML}
                <div class="kartu-header">
                    <div class="kartu-logo">
                        <img src="${sekolah.logo || LOGO_PLACEHOLDER}" alt="Logo">
                    </div>
                    <div class="kartu-header-text">
                        <h3 style="font-size:8pt;">KARTU PESERTA</h3>
                        <h3>${sekolah.jenis || 'JENIS UJIAN'}</h3>
                        <h3>${sekolah.nama || 'NAMA SEKOLAH'}</h3>
                        <p>TAHUN PELAJARAN ${sekolah.tahun || '2024/2025'}</p>
                    </div>
                </div>
                <div class="kartu-content">
                    <div class="kartu-foto">
                        ${siswa.foto ? `<img src="${siswa.foto}" alt="Foto Siswa">` : `<img src="${FOTO_PLACEHOLDER}" alt="Foto Placeholder">`}
                    </div>
                    <div class="kartu-identitas">
                        <table>
                            <tr><td>Nama Lengkap</td><td>:</td><td style="font-weight:bold;">${siswa.nama || ''}</td></tr>
                            <tr><td>Tempat, Tgl Lahir</td><td>:</td><td>${siswa.tempatLahir || ''}, ${formatSimpleDate(siswa.tanggalLahir)}</td></tr>
                            <tr><td>Jenis Kelamin</td><td>:</td><td>${siswa.jenisKelamin || ''}</td></tr>
							<tr><td>NISN</td><td>:</td><td>${siswa.nisn || ''}</td></tr>
							<tr><td>Kelas / Sesi</td><td>:</td><td>${siswa.kelas || ''}</td></tr>
							<tr><td width="75">No. Peserta</td><td width="5">:</td><td style="font-weight:bold;">${siswa.nomorPeserta || ''}</td></tr>
							<tr><td>Password</td><td>:</td><td style="font-weight:bold;">${siswa.nis || ''}</td></tr>
                            <tr><td>Ruang</td><td>:</td><td>${siswa.ruang || ''}</td></tr>
                        </table>
                    </div>
                </div>
                <hr style="border: none; border-top: 1px solid black; margin: 5px 0;">
                <div style="text-align: center; font-weight: bold; font-size: 7pt; margin-bottom: 1px;line-height:1.1;">JADWAL</div>
				<div style="text-align: center; font-weight: bold; font-size: 7pt; margin-bottom: 5px;line-height:1.1;">${sekolah.jenis || 'JENIS UJIAN'}</div>
                <div class="kartu-jadwal">
                    <table>
                        <thead>
                            <tr>
                                <th width="10">No.</th>
                                <th width="105">Hari, Tanggal</th>
                                <th width="60">Waktu</th>
                                <th>Mata Pelajaran</th>
                                <th width="20">Paraf</th>
                            </tr>
                        </thead>
                        <tbody>
                            ${jadwalRowsHTML}
                        </tbody>
                    </table>
                </div>
				
				<table>
					<tr>
					<td style="vertical-align:bottom;">
					<div class="kartu-tata-tertib">
					<p><strong>Note:</strong></p>
					<p>Kartu ini wajib disimpan dengan baik dan dilengkapi dengan kode QR yang merupakan tanda keabsahan dan keaslian.</p>
					</div>
					</td>
					<td width="10"> </td>
					<td width="185">
					<div class="ttd">
                        <p>${sekolah.kota || 'Kota'}, ${formatSimpleDate(sekolah.tanggalCetak)}</p>
                        <p>Kepala Madrasah</p>
                        <div id="${context}-qrcode-${siswa.nomorPeserta}" class="qrcode-container" title="TTD Digital oleh:\n${sekolah.kepsek}\nNIP. ${sekolah.nip}"></div>
                        <p class="nama-kepsek">${sekolah.kepsek || 'NAMA KEPALA SEKOLAH'}</p>
                        <p style="font-weight:bold;">NIP. ${sekolah.nip || '-'}</p>
					</div>
					</td>
					</tr>
				</table>
            </div>
        `;
    }

    function generatePrintLayout(indicesToPrint = null) {
        const cetakContainer = document.getElementById('cetak-container');
        cetakContainer.innerHTML = '';
        const siswaToPrint = indicesToPrint 
            ? indicesToPrint.map(index => state.siswa[index]) 
            : state.siswa;

        if (siswaToPrint.length === 0) {
            showCustomAlert('warning', 'Tidak Ada Siswa', 'Tidak ada siswa yang dipilih untuk dicetak.');
            return;
        }

        const CARDS_PER_PAGE = 4;
        const pages = [];
        for (let i = 0; i < siswaToPrint.length; i += CARDS_PER_PAGE) {
            const pageSiswa = siswaToPrint.slice(i, i + CARDS_PER_PAGE);
            pages.push(pageSiswa);
        }
        
        pages.forEach(pageSiswa => {
            const pageDiv = document.createElement('div');
            pageDiv.className = 'print-page';
            
            pageSiswa.forEach(siswa => {
                pageDiv.innerHTML += generateCardHTML(siswa, 'print');
            });

            cetakContainer.appendChild(pageDiv);
        });


        // Use setTimeout to ensure all cards are rendered in the DOM before generating QR codes
        setTimeout(() => {
            siswaToPrint.forEach(siswa => {
                generateQRCodeForCard(siswa, 'print');
            });
            
            // Delay printing slightly to allow QR code images to render
            setTimeout(() => {
                const originalTitle = document.title;
                document.title = `KARTU UJIAN - ${state.sekolah.nama || 'Sekolah'}`;
                window.print();
                document.title = originalTitle;
            }, 200);
        }, 0);
    }
    
    function handlePratinjauPrint() {
        const selectedKelas = pratinjauKelasFilter.value;
        let indicesToPrint = [];

        if (selectedKelas === 'all') {
            indicesToPrint = state.siswa.map((_, index) => index);
        } else {
            state.siswa.forEach((siswa, index) => {
                if (siswa.kelas === selectedKelas) {
                    indicesToPrint.push(index);
                }
            });
        }

        if (indicesToPrint.length === 0) {
            showCustomAlert('warning', 'Tidak Ada Siswa', 'Tidak ada siswa untuk dicetak pada kelas yang dipilih.');
            return;
        }

        generatePrintLayout(indicesToPrint);
    }

    // --- NOMOR MEJA FUNCTIONS ---
    function renderNomorMejaControls() {
        renderKelasFilterOptions();
        renderNomorMejaPreview();
    }
    
    function generateNomorMejaCardHTML(siswa) {
        const { sekolah } = state;
        return `
            <div class="nomor-meja-card">
                <div class="nomor-meja-header">
					<h3>NOMOR MEJA PESERTA</h3>
					<span class="nomor-meja-jenis-ujian">${sekolah.jenis || 'JENIS UJIAN'}</span>
                </div>
				<div class="kartu-foto" style="margin-top:10px;border: 1px solid #bdc3c7;">
                        ${siswa.foto ? `<img src="${siswa.foto}" alt="Foto Siswa">` : `<img src="${FOTO_PLACEHOLDER}" alt="Foto Placeholder">`}
                </div>
                <div class="nomor-meja-body">
                    <table style="line-height:1.2em;">
					<tr><td>${siswa.nama}</td></td>				
					<tr><td><p>${siswa.nomorPeserta}</p></tr></td>
					</table>
                </div>
                <div class="nomor-meja-footer">
                    <span class="nomor-meja-nama-sekolah">${sekolah.nama || 'NAMA SEKOLAH'}</span>
                    <span class="nomor-meja-tahun-ajaran">TAHUN PELAJARAN ${sekolah.tahun || '2024/2025'}</span>
                </div>
            </div>
        `;
    }

    function renderNomorMejaPreview() {
        const wrapper = document.getElementById('nomor-meja-wrapper');
        const paginationContainer = document.getElementById('nomor-meja-pagination-controls');
        const selectedKelas = nomorMejaKelasFilter.value;

        wrapper.innerHTML = '';
        paginationContainer.innerHTML = '';

        let siswaUntukPratinjau = (selectedKelas === 'all')
            ? state.siswa
            : state.siswa.filter(s => s.kelas === selectedKelas);

        // Update button text
        const btnPrintSpan = btnPrintNomorMeja.querySelector('span');
        if (selectedKelas === 'all') {
            btnPrintSpan.textContent = `Cetak Semua Nomor Meja (${state.siswa.length})`;
        } else {
            const count = siswaUntukPratinjau.length;
            btnPrintSpan.textContent = `Cetak Kelas ${selectedKelas} (${count})`;
        }

        if (siswaUntukPratinjau.length === 0) {
            wrapper.innerHTML = `<p style="width: 100%; text-align:center; color: #6c757d;">Tidak ada siswa di kelas yang dipilih.</p>`;
            return;
        }

        // Pagination
        const isMobile = window.matchMedia("(max-width: 768px)").matches;
        const ITEMS_PER_PAGE = isMobile ? 5 : 15; // 1x5 on mobile, 3x5 on desktop
        const totalPages = Math.ceil(siswaUntukPratinjau.length / ITEMS_PER_PAGE);

        if (state.nomorMejaCurrentPage > totalPages) {
            state.nomorMejaCurrentPage = totalPages > 0 ? totalPages : 1;
        }
        
        const startIndex = (state.nomorMejaCurrentPage - 1) * ITEMS_PER_PAGE;
        const endIndex = startIndex + ITEMS_PER_PAGE;
        const itemsOnPage = siswaUntukPratinjau.slice(startIndex, endIndex);

        wrapper.innerHTML = itemsOnPage.map(siswa => generateNomorMejaCardHTML(siswa)).join('');
        
        // Pagination controls
        if (totalPages > 1) {
            const prevDisabled = state.nomorMejaCurrentPage === 1 ? 'disabled' : '';
            const nextDisabled = state.nomorMejaCurrentPage === totalPages ? 'disabled' : '';

            paginationContainer.innerHTML = `
                <button id="nomor-meja-prev-page" class="btn-prev-page" ${prevDisabled}>Sebelumnya</button>
                <span>Halaman ${state.nomorMejaCurrentPage} dari ${totalPages}</span>
                <button id="nomor-meja-next-page" class="btn-next-page" ${nextDisabled}>Berikutnya</button>
            `;
            document.getElementById('nomor-meja-prev-page').onclick = () => { 
                if (state.nomorMejaCurrentPage > 1) {
                    state.nomorMejaCurrentPage--; 
                    renderNomorMejaPreview(); 
                }
            };
            document.getElementById('nomor-meja-next-page').onclick = () => { 
                if (state.nomorMejaCurrentPage < totalPages) {
                    state.nomorMejaCurrentPage++; 
                    renderNomorMejaPreview(); 
                }
            };
        }
    }

    function generateNomorMejaPrintLayout(indicesToPrint) {
        const cetakContainer = document.getElementById('cetak-container');
        cetakContainer.innerHTML = '';
        const siswaToPrint = indicesToPrint.map(index => state.siswa[index]);

        const CARDS_PER_PAGE = 15; // 3 columns x 5 rows
        const pages = [];
        for (let i = 0; i < siswaToPrint.length; i += CARDS_PER_PAGE) {
            pages.push(siswaToPrint.slice(i, i + CARDS_PER_PAGE));
        }
        
        pages.forEach(pageSiswa => {
            const pageDiv = document.createElement('div');
            pageDiv.className = 'nomor-meja-print-page';
            pageDiv.innerHTML = pageSiswa.map(siswa => generateNomorMejaCardHTML(siswa)).join('');
            cetakContainer.appendChild(pageDiv);
        });

        setTimeout(() => {
            const originalTitle = document.title;
            document.title = `NOMOR MEJA - ${state.sekolah.nama || 'Sekolah'}`;
            window.print();
            document.title = originalTitle;
        }, 100);
    }

    function handleNomorMejaPrint() {
        const selectedKelas = nomorMejaKelasFilter.value;
        let indicesToPrint = [];

        if (selectedKelas === 'all') {
            indicesToPrint = state.siswa.map((_, index) => index);
        } else {
            state.siswa.forEach((siswa, index) => {
                if (siswa.kelas === selectedKelas) {
                    indicesToPrint.push(index);
                }
            });
        }

        if (indicesToPrint.length === 0) {
            showCustomAlert('warning', 'Tidak Ada Siswa', 'Tidak ada siswa untuk dicetak pada kelas yang dipilih.');
            return;
        }

        generateNomorMejaPrintLayout(indicesToPrint);
    }

    // --- FOTO PESERTA FUNCTIONS ---
    function renderFotoPesertaControls() {
        renderKelasFilterOptions();
        renderFotoPesertaPreview();
    }

    function generateFotoPesertaCardHTML(siswa) {
        const fotoHTML = siswa.foto
            ? `<img src="${siswa.foto}" alt="Foto ${siswa.nama}">`
            : `<img src="${FOTO_PLACEHOLDER}" alt="Foto Placeholder">`;
        return `
			<div class="foto-peserta-card">
                <div class="foto-peserta-img-container">${fotoHTML}</div>
                <p class="foto-peserta-nama">${siswa.nama || ''}</p>
                <p class="foto-peserta-nomor">${siswa.nomorPeserta || ''}</p>
            </div>
        `;
    }
    
    function renderFotoPesertaPreview() {
        const wrapper = document.getElementById('foto-peserta-wrapper');
        const paginationContainer = document.getElementById('foto-peserta-pagination-controls');
        const selectedKelas = fotoPesertaKelasFilter.value;

        wrapper.innerHTML = '';
        paginationContainer.innerHTML = '';

        let siswaUntukPratinjau = (selectedKelas === 'all')
            ? state.siswa
            : state.siswa.filter(s => s.kelas === selectedKelas);
        
        const btnPrintSpan = btnPrintFotoPeserta.querySelector('span');
        if (selectedKelas === 'all') {
            btnPrintSpan.textContent = `Cetak Foto Peserta (${state.siswa.length})`;
        } else {
            const count = siswaUntukPratinjau.length;
            btnPrintSpan.textContent = `Cetak Kelas ${selectedKelas} (${count})`;
        }

        if (siswaUntukPratinjau.length === 0) {
            wrapper.innerHTML = `<p style="width: 100%; text-align:center; color: #6c757d;">Tidak ada siswa di kelas yang dipilih.</p>`;
            return;
        }

        const isMobile = window.matchMedia("(max-width: 768px)").matches;
        const ITEMS_PER_PAGE = isMobile ? 10 : 30;
        const totalPages = Math.ceil(siswaUntukPratinjau.length / ITEMS_PER_PAGE);

        if (state.fotoPesertaCurrentPage > totalPages) {
            state.fotoPesertaCurrentPage = totalPages > 0 ? totalPages : 1;
        }
        
        const startIndex = (state.fotoPesertaCurrentPage - 1) * ITEMS_PER_PAGE;
        const endIndex = startIndex + ITEMS_PER_PAGE;
        const itemsOnPage = siswaUntukPratinjau.slice(startIndex, endIndex);

        wrapper.innerHTML = itemsOnPage.map(siswa => generateFotoPesertaCardHTML(siswa)).join('');
        
        if (totalPages > 1) {
            const prevDisabled = state.fotoPesertaCurrentPage === 1 ? 'disabled' : '';
            const nextDisabled = state.fotoPesertaCurrentPage === totalPages ? 'disabled' : '';

            paginationContainer.innerHTML = `
                <button id="foto-peserta-prev-page" class="btn-prev-page" ${prevDisabled}>Sebelumnya</button>
                <span>Halaman ${state.fotoPesertaCurrentPage} dari ${totalPages}</span>
                <button id="foto-peserta-next-page" class="btn-next-page" ${nextDisabled}>Berikutnya</button>
            `;
            document.getElementById('foto-peserta-prev-page').onclick = () => { 
                if (state.fotoPesertaCurrentPage > 1) { state.fotoPesertaCurrentPage--; renderFotoPesertaPreview(); }
            };
            document.getElementById('foto-peserta-next-page').onclick = () => { 
                if (state.fotoPesertaCurrentPage < totalPages) { state.fotoPesertaCurrentPage++; renderFotoPesertaPreview(); }
            };
        }
    }

    function generateFotoPesertaPrintLayout(indicesToPrint) {
        const cetakContainer = document.getElementById('cetak-container');
        cetakContainer.innerHTML = '';
        const siswaToPrint = indicesToPrint.map(index => state.siswa[index]);

        const CARDS_PER_PAGE = 30; // 5 columns x 6 rows
        const pages = [];
        for (let i = 0; i < siswaToPrint.length; i += CARDS_PER_PAGE) {
            pages.push(siswaToPrint.slice(i, i + CARDS_PER_PAGE));
        }
        
        const { sekolah } = state;
        const headerHTML = `
            <div class="print-only-header">
                <h4>DAFTAR FOTO PESERTA</h4>
                <h4>${sekolah.jenis || 'JENIS UJIAN'}</h4>
                <h4>${sekolah.nama || 'NAMA SEKOLAH'}</h4>
				<h4 style="border-bottom: 2px solid black;">TAHUN PELAJARAN ${sekolah.tahun || '2024/2025'}</h4>
            </div>
        `;
        
        pages.forEach(pageSiswa => {
            const pageDiv = document.createElement('div');
            pageDiv.className = 'foto-peserta-print-page';
            pageDiv.innerHTML = pageSiswa.map(siswa => generateFotoPesertaCardHTML(siswa)).join('');
            cetakContainer.innerHTML += headerHTML;
            cetakContainer.appendChild(pageDiv);
        });

        setTimeout(() => {
            const originalTitle = document.title;
            document.title = `FOTO PESERTA - ${state.sekolah.nama || 'Sekolah'}`;
            window.print();
            document.title = originalTitle;
        }, 100);
    }

    function handleFotoPesertaPrint() {
        const selectedKelas = fotoPesertaKelasFilter.value;
        let indicesToPrint = [];

        if (selectedKelas === 'all') {
            indicesToPrint = state.siswa.map((_, index) => index);
        } else {
            state.siswa.forEach((siswa, index) => {
                if (siswa.kelas === selectedKelas) {
                    indicesToPrint.push(index);
                }
            });
        }

        if (indicesToPrint.length === 0) {
            showCustomAlert('warning', 'Tidak Ada Siswa', 'Tidak ada siswa untuk dicetak pada kelas yang dipilih.');
            return;
        }

        generateFotoPesertaPrintLayout(indicesToPrint);
    }
    
    // --- BACKUP, RESTORE, RESET FUNCTIONS ---
    function handleBackupData() {
        const dataToBackup = {
            sekolah: state.sekolah,
            mapel: state.mapel,
            jadwal: state.jadwal,
            siswa: state.siswa,
        };
        const jsonString = JSON.stringify(dataToBackup, null, 2);
        const blob = new Blob([jsonString], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        const timestamp = new Date().toISOString().slice(0, 19).replace(/[-:T]/g, '');
        link.download = `backup_kartu_ujian_${timestamp}.json`;
        link.href = url;
        document.body.appendChild(link); // Required for Firefox
        link.click();
        document.body.removeChild(link);
        URL.revokeObjectURL(url);
        showCustomAlert('success', 'Backup Berhasil', 'File backup telah diunduh.');
    }

    function handleRestoreFileSelect(event) {
        if (event.target.files.length > 0) {
            btnRestoreData.disabled = false;
        } else {
            btnRestoreData.disabled = true;
        }
    }

    async function handleRestoreData() {
        const file = restoreFileInput.files[0];
        if (!file) {
            showCustomAlert('warning', 'Tidak Ada File', 'Silakan pilih file backup terlebih dahulu.');
            return;
        }

        const confirmed = await showCustomConfirm(
            'Konfirmasi Restore',
            'Anda yakin ingin memulihkan data dari file ini? Semua data yang ada saat ini akan diganti.',
            'Ya, Pulihkan Data'
        );

        if (!confirmed) {
            restoreFileInput.value = '';
            btnRestoreData.disabled = true;
            return;
        }

        const reader = new FileReader();
        reader.onload = (e) => {
            try {
                const data = JSON.parse(e.target.result);
                // Basic validation
                if (data.sekolah && Array.isArray(data.mapel) && typeof data.jadwal === 'object' && Array.isArray(data.siswa)) {
                    state.sekolah = data.sekolah;
                    state.mapel = data.mapel;
                    state.jadwal = data.jadwal;
                    state.siswa = data.siswa;
                    
                    saveState();
                    // Reset UI states
                    state.siswaCurrentPage = 1;
                    state.mapelCurrentPage = 1;
                    state.pratinjauCurrentPage = 1;
                    state.nomorMejaCurrentPage = 1;
                    state.fotoPesertaCurrentPage = 1;
                    state.selectedSiswaIndices.clear();

                    // Full UI refresh
                    updateSharedUI();
                    renderSekolahSummary();
                    renderMapelList();
                    renderSiswaPage(); // This calls renderSiswaList and renderKelasFilterOptions
                    renderJadwalPage();
                    renderPratinjauControls();
                    renderNomorMejaControls();
                    renderFotoPesertaControls();
                    renderDashboard();
                    showPage('page-dashboard');

                    showCustomAlert('success', 'Restore Berhasil', 'Data telah berhasil dipulihkan dari file backup.');
                } else {
                    throw new Error('File backup tidak valid atau formatnya salah.');
                }
            } catch (error) {
                console.error('Restore failed:', error);
                showCustomAlert('error', 'Restore Gagal', `Terjadi kesalahan saat memproses file: ${error.message}`);
            } finally {
                restoreFileInput.value = '';
                btnRestoreData.disabled = true;
            }
        };
        reader.onerror = () => {
             showCustomAlert('error', 'Gagal Membaca File', 'Tidak dapat membaca file yang dipilih.');
             restoreFileInput.value = '';
             btnRestoreData.disabled = true;
        };
        reader.readAsText(file);
    }
    
    async function handleResetApp() {
        const confirmed = await showCustomConfirm(
            'Reset Aplikasi',
            'Apakah Anda benar-benar yakin ingin mereset aplikasi? Semua data akan hilang secara permanen dan tidak dapat dipulihkan.',
            'Ya, Reset Sekarang'
        );

        if (confirmed) {
            localStorage.removeItem(STORAGE_KEY);
            // Show a final message before reloading
            showCustomAlert('success', 'Aplikasi Direset', 'Aplikasi telah berhasil direset. Halaman akan dimuat ulang.');
            // Reload the page after a short delay to allow the user to read the message
            setTimeout(() => {
                window.location.reload();
            }, 2000); 
        }
    }


    // --- EVENT LISTENERS ---
    function addEventListeners() {
        // Sidebar & Nav
        navButtons.forEach(button => {
            button.addEventListener('click', () => {
                const pageId = button.id.replace('btn-', 'page-');
                showPage(pageId);
                closeMobileNav(); // Close nav on item click
            });
        });

        sidebarToggleBtn.addEventListener('click', () => {
            body.classList.toggle('sidebar-minimized');
        });

        mobileMenuToggle.addEventListener('click', openMobileNav);
        mobileMenuClose.addEventListener('click', closeMobileNav);
        
        // --- Sekolah ---
        btnEditSekolah.addEventListener('click', openSekolahModal);
        [btnCloseSekolahModal, btnCancelSekolahModal].forEach(btn => btn.addEventListener('click', closeSekolahModal));
        btnSaveSekolah.addEventListener('click', saveSekolah);
        handleImageUpload(sekolahLogoInput, logoPreview);
        
        // --- Mapel ---
        btnTambahMapel.addEventListener('click', () => {
            const nama = inputMapelBaru.value.trim();
            if (nama) {
                if (state.mapel.some(m => m.toLowerCase() === nama.toLowerCase())) {
                    showCustomAlert('error', 'Gagal Menambah', 'Mata pelajaran dengan nama tersebut sudah ada.');
                } else {
                    state.mapel.push(nama);
                    state.mapel.sort();
                    saveState();
                    renderMapelList();
                    updateMapelOptions(); // Update mapel dropdowns everywhere
                    inputMapelBaru.value = '';
                    showCustomAlert('success', 'Berhasil', `Mata pelajaran "${nama}" berhasil ditambahkan.`);
                }
            } else {
                showCustomAlert('warning', 'Input Kosong', 'Nama mata pelajaran tidak boleh kosong.');
            }
        });
        
        // Event delegation for mapel edit/delete
        daftarMapelContainer.addEventListener('click', async (e) => {
            const editBtn = e.target.closest('.btn-edit');
            const deleteBtn = e.target.closest('.btn-delete');

            if (editBtn) {
                const index = parseInt(editBtn.dataset.index, 10);
                openMapelEditModal(index);
            }
            if (deleteBtn) {
                const index = parseInt(deleteBtn.dataset.index, 10);
                const mapelName = state.mapel[index];
                const confirmed = await showCustomConfirm(
                    'Hapus Mata Pelajaran?',
                    `Anda yakin ingin menghapus mata pelajaran "${mapelName}"? Tindakan ini tidak dapat diurungkan.`
                );
                if (confirmed) {
                    state.mapel.splice(index, 1);
                    saveState();
                    renderMapelList();
                    updateMapelOptions();
                    showCustomAlert('success', 'Berhasil', `Mata pelajaran "${mapelName}" telah dihapus.`);
                }
            }
        });
        
        // Mapel Edit Modal buttons
        [btnCloseMapelEditModal, btnCancelMapelEditModal].forEach(btn => btn.addEventListener('click', closeMapelEditModal));
        btnSaveMapelEdit.addEventListener('click', saveMapelEdit);


        // --- Jadwal ---
        jadwalKelasContainer.addEventListener('click', e => {
            const btn = e.target.closest('.btn-atur-jadwal');
            if (btn) {
                openJadwalModal(btn.dataset.kelas);
            }
        });

        [btnCloseJadwalModal, btnCancelJadwalModal].forEach(btn => btn.addEventListener('click', closeJadwalModal));
        btnSaveJadwal.addEventListener('click', saveJadwal);
        btnTambahHari.addEventListener('click', () => addJadwalRow());

        // Event delegation for jadwal modal
        jadwalModal.addEventListener('click', e => {
            const btnHapusHari = e.target.closest('.btn-hapus-hari');
            const btnHapusMapel = e.target.closest('.btn-hapus-mapel');
            const btnAddMapel = e.target.closest('.btn-add-mapel');

            if (btnHapusHari) {
                btnHapusHari.closest('.jadwal-day-card').remove();
            }
            if (btnHapusMapel) {
                btnHapusMapel.closest('.mapel-input-item').remove();
            }
            if (btnAddMapel) {
                const mapelContainer = btnAddMapel.previousElementSibling;
                mapelContainer.appendChild(createMapelInputItem());
            }
        });
        
        // --- Siswa ---
        btnInputSiswaBaru.addEventListener('click', () => openSiswaModal());
        btnExportSiswa.addEventListener('click', exportSiswaCSV);
        btnImportSiswa.addEventListener('click', openImportModal);

        // Siswa Modal buttons
        [btnCloseModal, btnCancelModal].forEach(btn => btn.addEventListener('click', closeSiswaModal));
        btnSaveSiswa.addEventListener('click', saveSiswa);
        handleImageUpload(siswaFotoInput, fotoPreview);
        
        // Import Modal buttons
        [btnCloseImportModal, btnCancelImportModal].forEach(btn => btn.addEventListener('click', closeImportModal));
        btnDownloadTemplate.addEventListener('click', downloadCSVTemplate);
        btnConfirmImport.addEventListener('click', () => {
            const file = importCsvFileInput.files[0];
            if (file) {
                const reader = new FileReader();
                reader.onload = (e) => processImportedCSV(e.target.result);
                reader.readAsText(file);
            } else {
                showCustomAlert('warning', 'Tidak Ada File', 'Silakan pilih file CSV terlebih dahulu.');
            }
        });

        // Siswa list filtering and sorting
        searchSiswaInput.addEventListener('input', () => {
            state.siswaSearchQuery = searchSiswaInput.value;
            clearSearchBtn.classList.toggle('hidden', !state.siswaSearchQuery);
            state.siswaCurrentPage = 1;
            renderSiswaList();
        });
        clearSearchBtn.addEventListener('click', () => {
            searchSiswaInput.value = '';
            state.siswaSearchQuery = '';
            clearSearchBtn.classList.add('hidden');
            renderSiswaList();
        });
        itemsPerPageSelect.addEventListener('change', () => {
            state.siswaItemsPerPage = itemsPerPageSelect.value;
            state.siswaCurrentPage = 1;
            renderSiswaList();
        });
        sortSiswaSelect.addEventListener('change', () => {
            state.siswaSortKey = sortSiswaSelect.value;
            renderSiswaList();
        });
        filterKelasSelect.addEventListener('change', () => {
            state.siswaFilterKelas = filterKelasSelect.value;
            state.siswaCurrentPage = 1;
            renderSiswaList();
        });
        
        // Siswa list item actions (edit/delete/select)
        daftarSiswaContainer.addEventListener('click', async (e) => {
            const editBtn = e.target.closest('.btn-edit');
            const deleteBtn = e.target.closest('.btn-delete');
            const checkbox = e.target.closest('.siswa-checkbox');
            const selectAllCheckbox = e.target.closest('#select-all-siswa-checkbox');
            
            if (editBtn) {
                openSiswaModal(parseInt(editBtn.dataset.index, 10));
            }
            if (deleteBtn) {
                const index = parseInt(deleteBtn.dataset.index, 10);
                const siswaName = state.siswa[index].nama;
                const confirmed = await showCustomConfirm(
                    'Hapus Siswa?',
                    `Anda yakin ingin menghapus data siswa "${siswaName}"?`
                );
                if (confirmed) {
                    state.siswa.splice(index, 1);
                    state.selectedSiswaIndices.delete(index); // Remove from selection if deleted
                    saveState();
                    renderSiswaPage();
                    showCustomAlert('success', 'Berhasil', `Data siswa "${siswaName}" telah dihapus.`);
                }
            }
            if (checkbox) {
                const index = parseInt(checkbox.dataset.index, 10);
                if (checkbox.checked) {
                    state.selectedSiswaIndices.add(index);
                } else {
                    state.selectedSiswaIndices.delete(index);
                }
                renderSiswaList(); // Re-render to update styles and select-all state
            }
            if (selectAllCheckbox) {
                const filteredSiswa = getFilteredAndSortedSiswa();
                const itemsPerPage = state.siswaItemsPerPage === 'all' ? filteredSiswa.length : parseInt(state.siswaItemsPerPage, 10);
                const startIndex = (state.siswaCurrentPage - 1) * itemsPerPage;
                const endIndex = startIndex + itemsPerPage;
                const visibleIndices = filteredSiswa.slice(startIndex, endIndex).map(s => s.originalIndex);
                
                if (selectAllCheckbox.checked) {
                    visibleIndices.forEach(index => state.selectedSiswaIndices.add(index));
                } else {
                    visibleIndices.forEach(index => state.selectedSiswaIndices.delete(index));
                }
                renderSiswaList();
            }
        });
        
        // Bulk actions
        btnDeleteSelected.addEventListener('click', async () => {
            if (state.selectedSiswaIndices.size === 0) return;
            const confirmed = await showCustomConfirm(
                `Hapus ${state.selectedSiswaIndices.size} Siswa?`,
                `Anda yakin ingin menghapus ${state.selectedSiswaIndices.size} data siswa yang dipilih? Tindakan ini tidak dapat diurungkan.`
            );
            if (confirmed) {
                // Convert set to sorted array (descending) to avoid index shifting issues
                const indicesToDelete = [...state.selectedSiswaIndices].sort((a, b) => b - a);
                indicesToDelete.forEach(index => state.siswa.splice(index, 1));
                state.selectedSiswaIndices.clear();
                saveState();
                renderSiswaPage();
                showCustomAlert('success', 'Berhasil', `${indicesToDelete.length} data siswa telah dihapus.`);
            }
        });
        
        btnPrintSelected.addEventListener('click', () => {
            const indicesToPrint = [...state.selectedSiswaIndices];
            if (indicesToPrint.length === 0) {
                 showCustomAlert('warning', 'Tidak Ada Pilihan', 'Tidak ada siswa yang dipilih untuk dicetak.');
                return;
            }
            generatePrintLayout(indicesToPrint);
        });

        // Pratinjau & Cetak
        pratinjauKelasFilter.addEventListener('change', () => {
            state.pratinjauCurrentPage = 1;
            renderPreview();
        });
        btnPrintPratinjau.addEventListener('click', handlePratinjauPrint);
        
        // Nomor Meja
        nomorMejaKelasFilter.addEventListener('change', () => {
            state.nomorMejaCurrentPage = 1;
            renderNomorMejaPreview();
        });
        btnPrintNomorMeja.addEventListener('click', handleNomorMejaPrint);
        
        // Foto Peserta
        fotoPesertaKelasFilter.addEventListener('change', () => {
            state.fotoPesertaCurrentPage = 1;
            renderFotoPesertaPreview();
        });
        btnPrintFotoPeserta.addEventListener('click', handleFotoPesertaPrint);

        // Backup, Restore, Reset
        btnBackupData.addEventListener('click', handleBackupData);
        restoreFileInput.addEventListener('change', handleRestoreFileSelect);
        btnRestoreData.addEventListener('click', handleRestoreData);
        btnResetApp.addEventListener('click', handleResetApp);
    }
    

    // --- INITIALIZATION ---
    function init() {
        loadState();
        addEventListeners();
        updateSharedUI();
        renderSekolahSummary();
        renderMapelList();
        renderSiswaPage();
        showPage('page-dashboard'); // Show dashboard on load
    }

    init();
});