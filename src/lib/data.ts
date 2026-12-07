export type OrgRole = "OSIS" | "MPK";
export type MemberGroup = "BPH" | "DEPARTEMEN" | "KOMISI";

export interface MemberRecord {
  id: string;
  org: OrgRole;
  group: MemberGroup;
  unitCode: string | null;
  unitName: string | null;
  isLeader: boolean;
  roleTitle: string;
  fullName: string;
  photoUrl: string;
  sortOrder: number;
}

export interface VisionMissionRecord {
  org: OrgRole;
  visi: string;
  misi: string[];
}

export interface ProkerItem {
  namaProker: string;
  deskripsi: string;
  status: string;
}

export interface DepartemenMeta {
  nomor: number;
  kode: string;
  slug: string;
  nama: string;
  fokus: string;
  deskripsi: string;
  groupPhoto: string;
  bannerPhoto: string;
  proker: ProkerItem[];
}

export interface KomisiMeta {
  nomor: number;
  kode: string;
  slug: string;
  nama: string;
  fokus: string;
  tugas: string;
  deskripsi: string;
  groupPhoto: string;
  bannerPhoto: string;
  proker: ProkerItem[];
}

export const SITE_INFO = {
  projectName: "OSKA SMKN 1 Ciomas - Kabinet Aetheria 26/27",
  shortName: "OSKA SMKN 1 CIOMAS",
  cabinetName: "Kabinet Aetheria",
  period: "2026/2027",
  tagline: "Bersinergi dalam Aksi, Berintegritas dalam Aspirasi.",
  logoAsset: "/images/logo-aetheria-transparent.png",
  school: {
    name: "SMK Negeri 1 Ciomas",
    shortName: "SMKN 1 Ciomas",
    address: "Jl. Raya Laladon, Desa Laladon, Kec. Ciomas, Kabupaten Bogor, Jawa Barat 16610",
    mapEmbedUrl:
      "https://www.google.com/maps?q=SMK+Negeri+1+Ciomas,+Jl.+Raya+Laladon,+Ciomas,+Bogor&output=embed",
  },
} as const;

export const NAV_ROUTES = [
  { label: "Beranda", path: "/" },
  { label: "Struktur OSIS", path: "/struktur-osis" },
  { label: "Struktur MPK", path: "/struktur-mpk" },
  { label: "Dokumentasi", path: "/dokumentasi" },
  { label: "Informasi", path: "/informasi" },
  { label: "Aspirasi", path: "/aspirasi" },
  { label: "Profile Aetheria", path: "/profile-aetheria" },
] as const;

export const DOKUMENTASI_CATEGORIES = [
  "Event Sekolah",
  "OSIS",
  "MPK",
  "Proker Departemen",
] as const;

export const INFORMASI_CATEGORIES = [
  "Event & Lomba",
  "Pengumuman Resmi",
  "Hasil Sidang/Evaluasi",
  "Dokumentasi",
] as const;

export const BERANDA_CONTENT = {
  tentang: {
    title: "Tentang OSIS & MPK",
    description:
      "Kolaborasi sinergis antara eksekutif siswa (OSIS) dan legislatif siswa (MPK) SMKN 1 Ciomas dalam mewujudkan lingkungan sekolah yang kreatif, demokratis, dan berprestasi.",
  },
  visiMisiUmum: {
    visi: "Mewujudkan OSKA SMKN 1 Ciomas yang adaptif, aspiratif, berkarakter, dan unggul dalam karya pada periode 2026/2027.",
    misi: [
      "Mengoptimalkan fungsi pengawasan dan penyaluran aspirasi siswa secara transparan.",
      "Menghadirkan program kerja inovatif berbasis minat, bakat, dan teknologi.",
      "Memperkuat solidaritas internal serta sinergi antar-ekstrakurikuler di SMKN 1 Ciomas.",
    ],
  },
} as const;

export const OSIS_DEPARTEMEN_META: DepartemenMeta[] = [
  {
    nomor: 1,
    kode: "KBP",
    slug: "kbp",
    nama: "Keimanan dan Budi Pekerti",
    fokus: "Pembinaan akhlak, kegiatan keagamaan, dan penanaman karakter warga sekolah.",
    deskripsi:
      "Deskripsi lengkap tugas pokok, fungsi, dan arah gerak Departemen Keimanan dan Budi Pekerti (KBP) Kabinet Aetheria 2026/2027 dalam membina karakter religius, etika pergaulan, dan kepedulian sosial siswa SMK Negeri 1 Ciomas.",
    groupPhoto: "/images/osis/kbp/foto-bersama.jpg",
    bannerPhoto: "/images/osis/kbp/banner.jpg",
    proker: [
      {
        namaProker: "Program Kerja Unggulan 1 KBP",
        deskripsi: "Penjelasan singkat pelaksanaan dan tujuan program kerja keagamaan sekolah.",
        status: "Terjadwal",
      },
      {
        namaProker: "Program Kerja Unggulan 2 KBP",
        deskripsi: "Penjelasan singkat pelaksanaan dan tujuan program pembinaan budi pekerti.",
        status: "Terjadwal",
      },
    ],
  },
  {
    nomor: 2,
    kode: "DPHBN",
    slug: "dphbn",
    nama: "Demokrasi, Politik, HAM, dan Bela Negara",
    fokus: "Kedisiplinan upacara, wawasan kebangsaan, tata tertib, dan budaya demokrasi siswa.",
    deskripsi:
      "Deskripsi lengkap tugas pokok, fungsi, dan arah gerak Departemen Demokrasi, Politik, HAM, dan Bela Negara (DPHBN) Kabinet Aetheria 2026/2027 dalam membangun kedisiplinan, kesadaran berbangsa, dan budaya demokrasi sehat di lingkungan sekolah.",
    groupPhoto: "/images/osis/dphbn/foto-bersama.jpg",
    bannerPhoto: "/images/osis/dphbn/banner.jpg",
    proker: [
      {
        namaProker: "Program Kerja Unggulan 1 DPHBN",
        deskripsi: "Penjelasan singkat pelaksanaan dan tujuan program kedisiplinan dan upacara.",
        status: "Terjadwal",
      },
      {
        namaProker: "Program Kerja Unggulan 2 DPHBN",
        deskripsi: "Penjelasan singkat pelaksanaan dan tujuan program pendidikan demokrasi siswa.",
        status: "Terjadwal",
      },
    ],
  },
  {
    nomor: 3,
    kode: "KWU",
    slug: "kwu",
    nama: "Kewirausahaan",
    fokus: "Pengembangan kreativitas usaha siswa, bazar sekolah, dan kemandirian ekonomi kreatif.",
    deskripsi:
      "Deskripsi lengkap tugas pokok, fungsi, dan arah gerak Departemen Kewirausahaan (KWU) Kabinet Aetheria 2026/2027 dalam mendorong jiwa wirausaha muda, pengelolaan bazar event sekolah, dan produk kreatif siswa.",
    groupPhoto: "/images/osis/kwu/foto-bersama.jpg",
    bannerPhoto: "/images/osis/kwu/banner.jpg",
    proker: [
      {
        namaProker: "Program Kerja Unggulan 1 KWU",
        deskripsi: "Penjelasan singkat pelaksanaan dan tujuan bazar kewirausahaan siswa.",
        status: "Terjadwal",
      },
      {
        namaProker: "Program Kerja Unggulan 2 KWU",
        deskripsi: "Penjelasan singkat pelaksanaan dan tujuan pelatihan bisnis kreatif pelajar.",
        status: "Terjadwal",
      },
    ],
  },
  {
    nomor: 4,
    kode: "KJOB",
    slug: "kjob",
    nama: "Kesehatan Jasmani, Olahraga, dan Bakat",
    fokus: "Pembinaan olahraga, kesehatan lingkungan sekolah, dan pengembangan prestasi non-akademik.",
    deskripsi:
      "Deskripsi lengkap tugas pokok, fungsi, dan arah gerak Departemen Kesehatan Jasmani, Olahraga, dan Bakat (KJOB) Kabinet Aetheria 2026/2027 dalam menyelenggarakan kompetisi olahraga, gerakan hidup sehat, serta fasilitasi bakat siswa.",
    groupPhoto: "/images/osis/kjob/foto-bersama.jpg",
    bannerPhoto: "/images/osis/kjob/banner.jpg",
    proker: [
      {
        namaProker: "Program Kerja Unggulan 1 KJOB",
        deskripsi: "Penjelasan singkat pelaksanaan dan tujuan pekan olahraga antar kelas.",
        status: "Terjadwal",
      },
      {
        namaProker: "Program Kerja Unggulan 2 KJOB",
        deskripsi: "Penjelasan singkat pelaksanaan dan tujuan kampanye kebugaran jasmani siswa.",
        status: "Terjadwal",
      },
    ],
  },
  {
    nomor: 5,
    kode: "SLS",
    slug: "sls",
    nama: "Seni Budaya, Literasi, dan Sastra",
    fokus: "Ekspresi seni pertunjukan, gerakan literasi sekolah, dan apresiasi karya sastra siswa.",
    deskripsi:
      "Deskripsi lengkap tugas pokok, fungsi, dan arah gerak Departemen Seni Budaya, Literasi, dan Sastra (SLS) Kabinet Aetheria 2026/2027 dalam menghidupkan pentas seni, budaya baca, dan kreativitas sastra warga SMKN 1 Ciomas.",
    groupPhoto: "/images/osis/sls/foto-bersama.jpg",
    bannerPhoto: "/images/osis/sls/banner.jpg",
    proker: [
      {
        namaProker: "Program Kerja Unggulan 1 SLS",
        deskripsi: "Penjelasan singkat pelaksanaan dan tujuan festival seni budaya sekolah.",
        status: "Terjadwal",
      },
      {
        namaProker: "Program Kerja Unggulan 2 SLS",
        deskripsi: "Penjelasan singkat pelaksanaan dan tujuan gerakan literasi dan sastra pelajar.",
        status: "Terjadwal",
      },
    ],
  },
  {
    nomor: 6,
    kode: "KSIT",
    slug: "ksit",
    nama: "Komunikasi, Sosial, Informasi, dan Teknologi",
    fokus: "Dokumentasi visual, pengelolaan informasi publik, dan inovasi media digital OSKA.",
    deskripsi:
      "Deskripsi lengkap tugas pokok, fungsi, dan arah gerak Departemen Komunikasi, Sosial, Informasi, dan Teknologi (KSIT) Kabinet Aetheria 2026/2027 dalam publikasi kegiatan, dokumentasi kreatif, dan pengembangan portal digital OSKA.",
    groupPhoto: "/images/osis/ksit/foto-bersama.jpg",
    bannerPhoto: "/images/osis/ksit/banner.jpg",
    proker: [
      {
        namaProker: "Program Kerja Unggulan 1 KSIT",
        deskripsi: "Penjelasan singkat pelaksanaan dan tujuan pengelolaan media informasi dan portal OSKA.",
        status: "Terjadwal",
      },
      {
        namaProker: "Program Kerja Unggulan 2 KSIT",
        deskripsi: "Penjelasan singkat pelaksanaan dan tujuan dokumentasi visual seluruh agenda kabinet.",
        status: "Terjadwal",
      },
    ],
  },
];

export const MPK_KOMISI_META: KomisiMeta[] = [
  {
    nomor: 1,
    kode: "KOMISI_1",
    slug: "komisi-1",
    nama: "Komisi 1",
    fokus: "Legislasi & Peraturan Organisasi",
    tugas: "Merumuskan, meninjau, dan menjaga konsistensi AD/ART serta ketetapan organisasi siswa.",
    deskripsi:
      "Bertanggung jawab merancang, mengkaji, dan menyusun produk hukum serta AD/ART organisasi siswa di SMK Negeri 1 Ciomas.",
    groupPhoto: "/images/mpk/komisi-1/foto-bersama.jpg",
    bannerPhoto: "/images/mpk/komisi-1/banner.jpg",
    proker: [
      {
        namaProker: "Sidang Pleno & Revisi AD/ART OSKA",
        deskripsi: "Penetapan aturan dasar organisasi periode 2026/2027.",
        status: "Terjadwal",
      },
    ],
  },
  {
    nomor: 2,
    kode: "KOMISI_2",
    slug: "komisi-2",
    nama: "Komisi 2",
    fokus: "Aspirasi & Hubungan Masyarakat",
    tugas: "Menyerap suara kelas, mengelola kanal aspirasi terbuka, dan menjembatani komunikasi dengan sekolah.",
    deskripsi:
      "Menjembatani komunikasi antara siswa, OSIS, dan pihak sekolah serta mengelola forum penyaluran aspirasi.",
    groupPhoto: "/images/mpk/komisi-2/foto-bersama.jpg",
    bannerPhoto: "/images/mpk/komisi-2/banner.jpg",
    proker: [
      {
        namaProker: "Forum Aspirasi Terbuka Siswa",
        deskripsi: "Penjaringan aspirasi berkala dari perwakilan kelas.",
        status: "Terjadwal",
      },
    ],
  },
  {
    nomor: 3,
    kode: "KOMISI_3",
    slug: "komisi-3",
    nama: "Komisi 3",
    fokus: "Pengawasan & Evaluasi Program Kerja",
    tugas: "Memantau pelaksanaan program kerja OSIS dan menyusun laporan evaluasi yang objektif.",
    deskripsi:
      "Mengawasi jalannya seluruh program kerja OSIS serta menyusun laporan evaluasi kinerja secara objektif.",
    groupPhoto: "/images/mpk/komisi-3/foto-bersama.jpg",
    bannerPhoto: "/images/mpk/komisi-3/banner.jpg",
    proker: [
      {
        namaProker: "Monitoring & Evaluasi Triwulan OSIS",
        deskripsi: "Audit pelaksanaan proker dan laporan pertanggungjawaban.",
        status: "Terjadwal",
      },
    ],
  },
];

export const DEFAULT_VISION_MISSION: Record<OrgRole, VisionMissionRecord> = {
  OSIS: {
    org: "OSIS",
    visi: "Menjadikan OSIS SMKN 1 Ciomas sebagai wadah pergerakan siswa yang progresif, disiplin, dan berdampak nyata.",
    misi: [
      "Menjalankan program kerja yang relevan dengan perkembangan zaman dan kebutuhan siswa.",
      "Membangun budaya kerja kolaboratif, responsif, dan profesional di setiap departemen.",
    ],
  },
  MPK: {
    org: "MPK",
    visi: "Mewujudkan MPK SMKN 1 Ciomas sebagai lembaga legislatif siswa yang kritis, objektif, dan terpercaya.",
    misi: [
      "Menampung dan mengawal aspirasi seluruh warga SMKN 1 Ciomas secara akuntabel.",
      "Mengawasi serta mengevaluasi kinerja OSIS secara konstruktif dan profesional.",
    ],
  },
};

function buildInitialOsisMembers(): MemberRecord[] {
  const members: MemberRecord[] = [];

  const bph: Array<{ roleTitle: string; fullName: string; photoUrl: string }> = [
    { roleTitle: "Ketua OSIS", fullName: "Muhamad Hafidz Kanz Basri", photoUrl: "/images/osis/bph/ketua.jpg" },
    { roleTitle: "Wakil Ketua I (Mitratama)", fullName: "Muhamad Paisal", photoUrl: "/images/osis/bph/wakil-1.jpg" },
    { roleTitle: "Wakil Ketua II (Mitramuda)", fullName: "Rifqi Syawal", photoUrl: "/images/osis/bph/wakil-2.jpg" },
    { roleTitle: "Sekretaris 1", fullName: "Siti Nur Fadilah", photoUrl: "/images/osis/bph/sekretaris-1.jpg" },
    { roleTitle: "Sekretaris 2", fullName: "Maryska", photoUrl: "/images/osis/bph/sekretaris-2.jpg" },
    { roleTitle: "Bendahara 1", fullName: "Oktavia", photoUrl: "/images/osis/bph/bendahara-1.jpg" },
    { roleTitle: "Bendahara 2", fullName: "Fidelya", photoUrl: "/images/osis/bph/bendahara-2.jpg" },
  ];

  bph.forEach((item, index) => {
    members.push({
      id: `osis-bph-${index + 1}`,
      org: "OSIS",
      group: "BPH",
      unitCode: "BPH",
      unitName: "Badan Pengurus Harian",
      isLeader: index === 0,
      roleTitle: item.roleTitle,
      fullName: item.fullName,
      photoUrl: item.photoUrl,
      sortOrder: index + 1,
    });
  });

  const deptRosters: Array<{
    kode: string;
    nama: string;
    ketua: string;
    anggota: string[];
  }> = [
    {
      kode: "KBP",
      nama: "Keimanan dan Budi Pekerti",
      ketua: "Ahmad Sodikin Pratama",
      anggota: [
        "Muhammad Ataya Lubna Sakhi",
        "Maya Nur Algisty",
        "Lakeisha Arshavina Fathania Rizqi",
        "Siti Fitriyah Thoyyibah",
        "Kayyisah Athirah Adhwa",
        "Livya Indriansyah",
      ],
    },
    {
      kode: "DPHBN",
      nama: "Demokrasi, Politik, HAM, dan Bela Negara",
      ketua: "Rafi Al Fathin",
      anggota: [
        "Willni Jessi Devina Gulo",
        "Reza Pratiwi",
        "Marisa Maulidia",
        "Muhammad Rizqi Arrahman",
        "Nazira Chaerunissa Hidayat",
        "Zaskia Zafira",
        "Alena Azalea N",
        "Salwa Khaerunnisa",
        "Jihan Aqila Aulia",
        "Syakila Ramadani",
      ],
    },
    {
      kode: "KWU",
      nama: "Kewirausahaan",
      ketua: "Rheno",
      anggota: [
        "Widya Araya Zain",
        "Khoirunnisa Azzahro",
        "Adhelia Putri Ramadhani",
        "Putri Amelia Zulfah",
        "Siti Ajwa Aprilia",
      ],
    },
    {
      kode: "KJOB",
      nama: "Kesehatan Jasmani, Olahraga, dan Bakat",
      ketua: "Arsenio Yosuarixon Sigalingging",
      anggota: [
        "Muhammad Fathan Ali Khalifah",
        "Muhamad Bachrul Ulum",
        "Muhammad Refan Pratama",
        "Mas Yuki Anwar Asshiddqi",
        "Muhammad Azriel Alfaqih",
        "Muhamad Syahrul Ramadhan",
        "Delvin Cahyana",
      ],
    },
    {
      kode: "SLS",
      nama: "Seni Budaya, Literasi, dan Sastra",
      ketua: "Aditya Rayyan Heristyanto",
      anggota: [
        "Muhammad Devara Hermawan",
        "Citra Zivana Aprillia",
        "Sukma Kandiyas",
        "Aisyah Firzana",
        "Putra Raden Al Aziz",
        "Devina Agustina Putri",
        "Muhammad Taqy Zulfadhly",
        "Davina Septiani Rahayu",
        "Rhiskia Fitri Rhamadani",
      ],
    },
    {
      kode: "KSIT",
      nama: "Komunikasi, Sosial, Informasi, dan Teknologi",
      ketua: "Ayra Ayyatul Khusna",
      anggota: [
        "Muhammad Rajib Zahir",
        "Zara Qisha Efyna Gunawan",
        "Citra Meisya Putri",
        "Meylani Putri Indahyati",
        "Alvino Febrian Nugraha",
      ],
    },
  ];

  deptRosters.forEach((dept) => {
    const slug = dept.kode.toLowerCase();
    members.push({
      id: `osis-${slug}-ketua`,
      org: "OSIS",
      group: "DEPARTEMEN",
      unitCode: dept.kode,
      unitName: dept.nama,
      isLeader: true,
      roleTitle: `Ketua Departemen ${dept.kode}`,
      fullName: dept.ketua,
      photoUrl: `/images/osis/${slug}/ketua.jpg`,
      sortOrder: 1,
    });
    dept.anggota.forEach((name, idx) => {
      members.push({
        id: `osis-${slug}-anggota-${idx + 1}`,
        org: "OSIS",
        group: "DEPARTEMEN",
        unitCode: dept.kode,
        unitName: dept.nama,
        isLeader: false,
        roleTitle: `Anggota Departemen ${dept.kode}`,
        fullName: name,
        photoUrl: `/images/osis/${slug}/anggota-${idx + 1}.jpg`,
        sortOrder: idx + 2,
      });
    });
  });

  return members;
}

function buildInitialMpkMembers(): MemberRecord[] {
  const bph: MemberRecord[] = [
    {
      id: "mpk-bph-1",
      org: "MPK",
      group: "BPH",
      unitCode: "BPH",
      unitName: "Badan Pengurus Harian MPK",
      isLeader: true,
      roleTitle: "Ketua Umum MPK",
      fullName: "[Nama Ketua Umum MPK]",
      photoUrl: "/images/mpk/ketua.jpg",
      sortOrder: 1,
    },
    {
      id: "mpk-bph-2",
      org: "MPK",
      group: "BPH",
      unitCode: "BPH",
      unitName: "Badan Pengurus Harian MPK",
      isLeader: false,
      roleTitle: "Wakil Ketua MPK",
      fullName: "[Nama Wakil Ketua MPK]",
      photoUrl: "/images/mpk/wakil.jpg",
      sortOrder: 2,
    },
    {
      id: "mpk-bph-3",
      org: "MPK",
      group: "BPH",
      unitCode: "BPH",
      unitName: "Badan Pengurus Harian MPK",
      isLeader: false,
      roleTitle: "Sekretaris Umum",
      fullName: "[Nama Sekretaris Umum MPK]",
      photoUrl: "/images/mpk/sekretaris.jpg",
      sortOrder: 3,
    },
    {
      id: "mpk-bph-4",
      org: "MPK",
      group: "BPH",
      unitCode: "BPH",
      unitName: "Badan Pengurus Harian MPK",
      isLeader: false,
      roleTitle: "Bendahara Umum",
      fullName: "[Nama Bendahara Umum MPK]",
      photoUrl: "/images/mpk/bendahara.jpg",
      sortOrder: 4,
    },
  ];

  const komisiMembers: MemberRecord[] = MPK_KOMISI_META.flatMap((komisi) => [
    {
      id: `mpk-${komisi.slug}-ketua`,
      org: "MPK",
      group: "KOMISI",
      unitCode: komisi.kode,
      unitName: komisi.fokus,
      isLeader: true,
      roleTitle: `Ketua ${komisi.nama}`,
      fullName: `Ketua ${komisi.nama}`,
      photoUrl: `/images/mpk/${komisi.slug}/ketua.jpg`,
      sortOrder: 1,
    },
    {
      id: `mpk-${komisi.slug}-anggota-1`,
      org: "MPK",
      group: "KOMISI",
      unitCode: komisi.kode,
      unitName: komisi.fokus,
      isLeader: false,
      roleTitle: `Anggota ${komisi.nama}`,
      fullName: `Anggota 1 ${komisi.nama}`,
      photoUrl: `/images/mpk/${komisi.slug}/anggota-1.jpg`,
      sortOrder: 2,
    },
    {
      id: `mpk-${komisi.slug}-anggota-2`,
      org: "MPK",
      group: "KOMISI",
      unitCode: komisi.kode,
      unitName: komisi.fokus,
      isLeader: false,
      roleTitle: `Anggota ${komisi.nama}`,
      fullName: `Anggota 2 ${komisi.nama}`,
      photoUrl: `/images/mpk/${komisi.slug}/anggota-2.jpg`,
      sortOrder: 3,
    },
  ]);

  return [...bph, ...komisiMembers];
}

export const INITIAL_OSIS_MEMBERS: MemberRecord[] = buildInitialOsisMembers();
export const INITIAL_MPK_MEMBERS: MemberRecord[] = buildInitialMpkMembers();

export const ASPIRASI_CATEGORIES = [
  "Program Kerja & Event Sekolah",
  "Fasilitas & Lingkungan Sekolah",
  "Evaluasi Kinerja OSKA 26/27",
  "Ekstrakurikuler & Bakat Siswa",
  "Kritik & Saran Umum",
] as const;

export const AETHERIA_PHILOSOPHY = [
  {
    code: "01",
    element: "Burung Phoenix",
    meaning:
      "Simbol kebangkitan, ketangguhan, dan pembaruan berkelanjutan. Kabinet Aetheria hadir membawa semangat baru yang tidak mudah menyerah menghadapi tantangan organisasi.",
  },
  {
    code: "02",
    element: "Bintang di Puncak",
    meaning:
      "Melambangkan cita-cita tinggi, arah kepemimpinan yang jernih, dan tekad mencetak prestasi yang mengharumkan nama SMKN 1 Ciomas.",
  },
  {
    code: "03",
    element: "Elemen Air",
    meaning:
      "Mencerminkan sifat adaptif, tenang dalam mengambil keputusan, serta mampu mengalir menyatukan seluruh aspirasi siswa lintas jurusan.",
  },
  {
    code: "04",
    element: "Elemen Api",
    meaning:
      "Representasi gairah berkarya, keberanian berinovasi, dan energi kolektif pengurus OSIS serta MPK dalam mengeksekusi program kerja.",
  },
  {
    code: "05",
    element: "Elemen Tanah",
    meaning:
      "Fondasi integritas, tanggung jawab, dan keberpihakan yang kokoh pada realitas serta kebutuhan seluruh warga SMK Negeri 1 Ciomas.",
  },
] as const;

export const DOCUMENTATION_SLOTS = [
  {
    id: "doc-1",
    title: "Pelantikan Pengurus OSKA 26/27",
    caption: "Slot dokumentasi resmi serah terima jabatan Kabinet Aetheria.",
    photoPath: "/images/gallery/pelantikan.jpg",
    span: "md:col-span-2 md:row-span-2",
  },
  {
    id: "doc-2",
    title: "Rapat Kerja Kabinet Aetheria",
    caption: "Slot dokumentasi penyusunan program kerja tahunan.",
    photoPath: "/images/gallery/raker.jpg",
    span: "md:col-span-1",
  },
  {
    id: "doc-3",
    title: "Forum Aspirasi Siswa",
    caption: "Slot dokumentasi dialog terbuka MPK bersama perwakilan kelas.",
    photoPath: "/images/gallery/aspirasi.jpg",
    span: "md:col-span-1",
  },
  {
    id: "doc-4",
    title: "Kegiatan Ekstrakurikuler & Event Sekolah",
    caption: "Slot dokumentasi kolaborasi lintas ekstrakurikuler SMKN 1 Ciomas.",
    photoPath: "/images/gallery/event.jpg",
    span: "md:col-span-2",
  },
] as const;
