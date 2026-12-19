/* Dime Publisher - Shared Book Catalog, Audiobook, WhatsApp Checkout & Interactions */

const WHATSAPP_NUMBER = '6281226460973';
const PHONE_DISPLAY = '+62 812-2646-0973';

let audioCtx = null;
let audioInterval = null;
let audioPlayingBookId = null;
let audioElapsedSec = 0;

// Helper to generate crisp bespoke illustrated SVG data-URI book covers matching each title & theme
function createBookCoverSVG({ title, author, badge, bg1, bg2, accent, motif }) {
  const safeTitle = title.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  const safeAuthor = author.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  const safeBadge = badge.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

  // Split title into wrapped lines (max ~17 chars per line)
  const words = safeTitle.split(' ');
  const lines = [];
  let current = '';
  words.forEach(w => {
    if ((current + ' ' + w).trim().length <= 17) {
      current = (current + ' ' + w).trim();
    } else {
      if (current) lines.push(current);
      current = w;
    }
  });
  if (current) lines.push(current);
  const displayLines = lines.slice(0, 4);

  const titleTSPans = displayLines.map((line, i) =>
    `<tspan x="36" dy="${i === 0 ? 0 : 28}">${line}</tspan>`
  ).join('');

  let motifSVG = '';
  if (motif === 'bird') {
    motifSVG = `
      <circle cx="215" cy="275" r="56" fill="${accent}" fill-opacity="0.14"/>
      <path d="M180 285 C198 258, 224 245, 252 240 C238 256, 232 270, 230 284 C215 278, 198 280, 180 285 Z" fill="${accent}" fill-opacity="0.75"/>
      <path d="M172 248 C188 253, 200 262, 207 274 C193 271, 180 263, 172 248 Z" fill="#FFFFFF" fill-opacity="0.55"/>
    `;
  } else if (motif === 'comic') {
    motifSVG = `
      <polygon points="215,220 227,255 264,255 234,276 245,312 215,290 185,312 196,276 166,255 203,255" fill="${accent}" fill-opacity="0.82"/>
      <circle cx="215" cy="270" r="54" stroke="#FFFFFF" stroke-width="2" stroke-dasharray="6 4" fill="none" opacity="0.45"/>
    `;
  } else if (motif === 'portrait') {
    motifSVG = `
      <circle cx="215" cy="268" r="52" stroke="${accent}" stroke-width="2.5" fill="none" opacity="0.5"/>
      <circle cx="215" cy="252" r="18" fill="${accent}" fill-opacity="0.75"/>
      <path d="M182 304 C185 282, 245 282, 248 304" fill="${accent}" fill-opacity="0.75"/>
    `;
  } else if (motif === 'moon') {
    motifSVG = `
      <path d="M228 228 A42 42 0 1 0 256 296 A34 34 0 1 1 228 228 Z" fill="${accent}" fill-opacity="0.82"/>
      <circle cx="182" cy="242" r="3" fill="#FFFFFF" opacity="0.7"/>
      <circle cx="196" cy="295" r="2.5" fill="#FFFFFF" opacity="0.6"/>
    `;
  } else {
    motifSVG = `
      <rect x="172" y="232" width="84" height="72" rx="10" stroke="${accent}" stroke-width="2.5" fill="none" opacity="0.55"/>
      <line x1="186" y1="254" x2="242" y2="254" stroke="${accent}" stroke-width="3" stroke-linecap="round"/>
      <line x1="186" y1="270" x2="228" y2="270" stroke="#FFFFFF" stroke-width="2.5" stroke-linecap="round" opacity="0.7"/>
      <line x1="186" y1="286" x2="216" y2="286" stroke="${accent}" stroke-width="2.5" stroke-linecap="round"/>
    `;
  }

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="300" height="420" viewBox="0 0 300 420">
    <defs>
      <linearGradient id="g" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="${bg1}"/>
        <stop offset="100%" stop-color="${bg2}"/>
      </linearGradient>
    </defs>
    <rect width="300" height="420" rx="12" fill="url(#g)"/>
    <rect x="22" y="22" width="256" height="376" rx="6" fill="none" stroke="#FFFFFF" stroke-opacity="0.16" stroke-width="1.2"/>
    <text x="36" y="54" fill="${accent}" font-family="sans-serif" font-size="10" font-weight="700" letter-spacing="2.2">${safeBadge.toUpperCase()}</text>
    <line x1="36" y1="66" x2="78" y2="66" stroke="${accent}" stroke-width="2.5"/>
    <text x="36" y="106" fill="#FFFFFF" font-family="Georgia, serif" font-size="22" font-weight="700">${titleTSPans}</text>
    ${motifSVG}
    <line x1="36" y1="354" x2="264" y2="354" stroke="#FFFFFF" stroke-opacity="0.2" stroke-width="1"/>
    <text x="36" y="378" fill="#FFFFFF" font-family="sans-serif" font-size="12" font-weight="600">${safeAuthor}</text>
    <text x="264" y="378" text-anchor="end" fill="${accent}" font-family="sans-serif" font-size="10" font-weight="800" letter-spacing="1.8">DIME</text>
  </svg>`;

  return 'data:image/svg+xml;charset=UTF-8,' + encodeURIComponent(svg);
}

// Complete Catalog Matching User's Exact Book Lists + Home Featured Books
const BOOKS_CATALOG = [
  // Featured Home Books (from user's Home list)
  // FIKSI — BUKU NOVEL (6 Judul)
  {
    id: 'nov-1',
    title: 'To Kill a Mockingbird',
    author: 'Harper Lee',
    mainCategory: 'Fiksi',
    subCategory: 'Buku Novel',
    rating: '4.9',
    pages: '336 halaman',
    isbn: '978-006-1120-08-4',
    year: '2026',
    priceEbook: 55000,
    priceAudiobook: 65000,
    pricePrint: 95000,
    priceBundle: 135000,
    featuredHome: true,
    cover: 'to-kill-a-mockingbird.jpg',
    audiobook: {
      duration: '11j 42m',
    },
    synopsis: 'Kisah klasik tentang keadilan, empati, dan keberanian moral di kota kecil Maycomb melalui sudut pandang Scout Finch dan ayahnya, Atticus Finch.'
  },
  {
    id: 'nov-2',
    title: 'Pride and Prejudice',
    author: 'Jane Austen',
    mainCategory: 'Fiksi',
    subCategory: 'Buku Novel',
    rating: '4.9',
    pages: '368 halaman',
    isbn: '978-014-1439-51-8',
    year: '2026',
    priceEbook: 52000,
    pricePrint: 89000,
    priceBundle: 129000,
    featuredHome: false,
    cover: 'pride-and-prejudice.jpg',
    audiobook: {
      duration: '10j 18m', 
    },
    synopsis: 'Pertemuan penuh prasangka dan kecerdasan tajam antara Elizabeth Bennet dan Mr. Darcy dalam potret sosial masyarakat Inggris abad ke-19 yang tak lekang waktu.'
  },
  {
    id: 'nov-3',
    title: 'Brave New World',
    author: 'Aldous Huxley',
    mainCategory: 'Fiksi',
    subCategory: 'Buku Novel',
    rating: '4.8',
    pages: '288 halaman',
    isbn: '978-006-0850-52-4',
    year: '2026',
    priceEbook: 54000,
    pricePrint: 92000,
    priceBundle: 132000,
    featuredHome: false,
    cover: 'brave-new-world.jpg',
    audiobook: {
      duration: '8j 55m',
    },
    synopsis: 'Distopia visioner tentang masyarakat masa depan yang dikendalikan oleh rekayasa genetika, kenyamanan semu, dan hilangnya kebebasan berpikir individu.'
  },
  {
    id: 'nov-4',
    title: 'Serangkai',
    author: 'Valerie Patkar',
    mainCategory: 'Fiksi',
    subCategory: 'Buku Novel',
    rating: '4.8',
    pages: '312 halaman',
    isbn: '978-623-7439-14-1',
    year: '2026',
    priceEbook: 55000,
    pricePrint: 94000,
    priceBundle: 134000,
    featuredHome: true,
    cover: 'serangkai.png',
    audiobook: {
      duration: '7j 30m',
    },
    synopsis: 'Perjalanan berdamai dengan kehilangan dan merangkai kembali harapan baru antara Kai dan Deverra ketika masa lalu perlahan menemukan jalan pulangnya.'
  },
  {
    id: 'nov-5',
    title: 'Perempuan yang Menangis kepada Bulan Hitam',
    author: 'Dian Purnomo',
    mainCategory: 'Fiksi',
    subCategory: 'Buku Novel',
    rating: '4.9',
    pages: '320 halaman',
    isbn: '978-602-0649-32-0',
    year: '2026',
    priceEbook: 58000,
    pricePrint: 98000,
    priceBundle: 138000,
    featuredHome: true,
    cover: 'perempuan-yang-menangis-kepada-bulan-hitam.jpg',
    audiobook: {
      duration: '9j 12m',
    },
    synopsis: 'Kisah menyentuh tentang perjuangan Magi Diela melawan tradisi kawin tangkap di Sumba demi mempertahankan martabat, cinta, dan hak atas dirinya sendiri.'
  },
  {
    id: 'nov-6',
    title: 'Poetry in Our Heads',
    author: 'Kith',
    mainCategory: 'Fiksi',
    subCategory: 'Buku Novel',
    rating: '4.7',
    pages: '176 halaman',
    isbn: '978-623-8412-09-0',
    year: '2026',
    priceEbook: 44000,
    pricePrint: 75000,
    priceBundle: 115000,
    featuredHome: false,
    cover: 'poetry-in-our-heads.jpg',
    audiobook: {
      duration: '4j 20m',
    },
    synopsis: 'Prosa puitis tentang percakapan batin, ingatan yang singgah di kepala, dan potongan-potongan cerita sunyi yang terasa akrab bagi setiap pembaca.'
  },

  // FIKSI — BUKU KOMIK (6 Judul)
  {
    id: 'kom-1',
    title: 'Hawkeye, Volume 1: My Life as a Weapon',
    author: 'Matt Fraction',
    mainCategory: 'Fiksi',
    subCategory: 'Buku Komik',
    rating: '4.9',
    pages: '136 halaman',
    isbn: '978-078-5165-62-0',
    year: '2026',
    priceEbook: 65000,
    pricePrint: 115000,
    priceBundle: 155000,
    featuredHome: false,
    cover: 'hawkeye,-volume-1-my-life-as-a-weapon.jpg',
    audiobook: {
      duration: '3j 55m',
    },
    synopsis: 'Petualangan Clint Barton di luar tugas Avengers—melindungi penghuni apartemennya di Brooklyn dengan gaya visual tajam, jenaka, dan penuh aksi.'
  },
  {
    id: 'kom-2',
    title: 'Hawkeye, Volume 2: Little Hits',
    author: 'Matt Fraction',
    mainCategory: 'Fiksi',
    subCategory: 'Buku Komik',
    rating: '4.8',
    pages: '136 halaman',
    isbn: '978-078-5165-63-7',
    year: '2026',
    priceEbook: 65000,
    pricePrint: 115000,
    priceBundle: 155000,
    featuredHome: false,
    cover: 'hawkeye,-volume-2-little-hits.jpg',
    audiobook: {
      duration: '3j 51m',
    },
    synopsis: 'Kelanjutan kisah Clint Barton dan Kate Bishop menghadapi komplotan Tracksuit Mafia dalam balutan penceritaan grafis yang cerdas dan penuh kejutan.'
  },
  {
    id: 'kom-3',
    title: 'Hawkeye, Volume 3: L.A. Woman',
    author: 'Matt Fraction',
    mainCategory: 'Fiksi',
    subCategory: 'Buku Komik',
    rating: '4.8',
    pages: '144 halaman',
    isbn: '978-078-5183-90-7',
    year: '2026',
    priceEbook: 68000,
    pricePrint: 118000,
    priceBundle: 158000,
    featuredHome: false,
    cover: 'hawkeye,-volume-3-la-women.jpg',
    audiobook: {
      duration: '4j 05m',
    },
    synopsis: 'Kate Bishop memulai babak baru sebagai detektif swasta di Los Angeles sambil membuktikan bahwa panah dan kecerdikannya tak kalah mematikan.'
  },
  {
    id: 'kom-4',
    title: 'Hawkeye, Volume 4: Rio Bravo',
    author: 'Matt Fraction',
    mainCategory: 'Fiksi',
    subCategory: 'Buku Komik',
    rating: '4.9',
    pages: '160 halaman',
    isbn: '978-078-5185-31-4',
    year: '2026',
    priceEbook: 70000,
    pricePrint: 120000,
    priceBundle: 160000,
    featuredHome: false,
    cover: 'hawkeye,-volume-4-rio-bravo.jpg',
    audiobook: {
      duration: '4j 25m',
    },
    synopsis: 'Pertarungan penentuan untuk mempertahankan gedung apartemen dari ancaman pembunuh bayaran paling berbahaya dalam klimaks epik seri Hawkeye.'
  },
  {
    id: 'kom-5',
    title: 'Hawkeye, Volume 5: All-New Hawkeyes',
    author: 'Jeff Lemire',
    mainCategory: 'Fiksi',
    subCategory: 'Buku Komik',
    rating: '4.7',
    pages: '128 halaman',
    isbn: '978-078-5194-03-3',
    year: '2026',
    priceEbook: 64000,
    pricePrint: 112000,
    priceBundle: 152000,
    featuredHome: false,
    cover: 'hawkeye-vol-5.jpg',
    audiobook: {
      duration: '3j 35m',
    },
    synopsis: 'Dua generasi pemanah menggabungkan masa lalu dan masa kini saat misi rahasia menguji kepercayaan antara Clint Barton dan Kate Bishop.'
  },
  {
    id: 'kom-6',
    title: 'Hawkeye, Volume 6: Hawkeyes',
    author: 'Jeff Lemire',
    mainCategory: 'Fiksi',
    subCategory: 'Buku Komik',
    rating: '4.7',
    pages: '136 halaman',
    isbn: '978-078-5199-46-5',
    year: '2026',
    priceEbook: 64000,
    pricePrint: 112000,
    priceBundle: 152000,
    featuredHome: false,
    cover: 'hawkeye,-volume-6-hawkeyes.jpg',
    audiobook: {
      duration: '3j 45m',
    },
    synopsis: 'Misi penyelamatan lintas waktu yang mempertemukan tim pemanah dalam menghadapi konsekuensi dari keputusan masa lalu mereka.'
  },

  // NONFIKSI — BUKU BIOGRAFI & AUTOBIOGRAFI (6 Judul)
  {
    id: 'bio-1',
    title: 'Steve Jobs',
    author: 'Walter Isaacson',
    mainCategory: 'Nonfiksi',
    subCategory: 'Buku Biografi & Autobiografi',
    rating: '4.9',
    pages: '656 halaman',
    isbn: '978-145-1648-53-9',
    year: '2026',
    priceEbook: 75000,
    pricePrint: 135000,
    priceBundle: 175000,
    featuredHome: false,
    cover: 'steve-jobs.jpg',
    audiobook: {
      duration: '21j 15m',
    },
    synopsis: 'Biografi definitif sang pendiri Apple berdasarkan lebih dari empat puluh wawancara eksklusif, mengupas obsesi desain, inovasi teknologi, dan karakter visionernya.'
  },
  {
    id: 'bio-2',
    title: 'CHE GUEVARA SANG REVOLUSIONER',
    author: 'Robert Junaidi',
    mainCategory: 'Nonfiksi',
    subCategory: 'Buku Biografi & Autobiografi',
    rating: '4.7',
    pages: '264 halaman',
    isbn: '978-602-7933-42-2',
    year: '2026',
    priceEbook: 48000,
    pricePrint: 84000,
    priceBundle: 124000,
    featuredHome: false,
    cover: 'sang-revolusioner.jpg',
    audiobook: {
      duration: '7j 10m',
    },
    synopsis: 'Penelusuran riwayat hidup Ernesto Guevara dari mahasiswa kedokteran di Argentina hingga menjadi simbol pergerakan revolusioner Amerika Latin.'
  },
  {
    id: 'bio-3',
    title: 'Ayah…: Kisah Buya Hamka',
    author: 'Irfan Hamka',
    mainCategory: 'Nonfiksi',
    subCategory: 'Buku Biografi & Autobiografi',
    rating: '5.0',
    pages: '328 halaman',
    isbn: '978-602-7720-16-9',
    year: '2026',
    priceEbook: 56000,
    pricePrint: 96000,
    priceBundle: 136000,
    featuredHome: false,
    cover: 'kisah-buya-hamka.jpg',
    audiobook: {
      duration: '9j 05m',
    },
    synopsis: 'Memoar hangat dan menyentuh yang ditulis langsung oleh putra Buya Hamka tentang keteladanan ulama, sastrawan, dan pejuang bangsa di ruang keluarga.'
  },
  {
    id: 'bio-4',
    title: 'Dari Penjara Ke Penjara',
    author: 'Tan Malaka',
    mainCategory: 'Nonfiksi',
    subCategory: 'Buku Biografi & Autobiografi',
    rating: '4.9',
    pages: '480 halaman',
    isbn: '978-602-4811-28-0',
    year: '2026',
    priceEbook: 62000,
    pricePrint: 110000,
    priceBundle: 150000,
    featuredHome: false,
    cover: 'dari-penjara-ke-penjara.jpg',
    audiobook: {
      duration: '14j 20m',
    },
    synopsis: 'Autobiografi monumental Bapak Republik Indonesia yang ditulis di balik jeruji besi—merekam pengembaraan intelektual dan perjuangan kemerdekaan lintas negara.'
  },
  {
    id: 'bio-5',
    title: 'Catatan Seorang Demonstran',
    author: 'Soe Hok Gie',
    mainCategory: 'Nonfiksi',
    subCategory: 'Buku Biografi & Autobiografi',
    rating: '4.9',
    pages: '384 halaman',
    isbn: '978-979-3330-35-8',
    year: '2026',
    priceEbook: 58000,
    pricePrint: 98000,
    priceBundle: 138000,
    featuredHome: false,
    cover: 'catatan-seorang-demonstran.jpg',
    audiobook: {
      duration: '11j 05m',
    },
    synopsis: 'Kumpulan catatan harian jujur dan kritis dari aktivis muda Soe Hok Gie tentang idealisme, persahabatan, gunung, dan dinamika politik Indonesia tahun 1960-an.'
  },
  {
    id: 'bio-6',
    title: 'The Motorcycle Diaries: Notes on a Latin American Journey',
    author: 'Ernesto Che Guevara',
    mainCategory: 'Nonfiksi',
    subCategory: 'Buku Biografi & Autobiografi',
    rating: '4.8',
    pages: '240 halaman',
    isbn: '978-187-6175-70-2',
    year: '2026',
    priceEbook: 50000,
    pricePrint: 88000,
    priceBundle: 128000,
    featuredHome: false,
    cover: 'the-motorcycle-diaries.jpg',
    audiobook: {
      duration: '6j 55m',
    },
    synopsis: 'Catatan perjalanan melintasi Amerika Selatan dengan sepeda motor tua yang membuka mata penulis terhadap realitas sosial dan kemanusiaan.'
  },

  // NONFIKSI — BUKU PENGEMBANGAN DIRI (6 Judul)
  {
    id: 'dev-1',
    title: 'Atomic Habits: An Easy & Proven Way to Build Good Habits & Break Bad Ones',
    author: 'James Clear',
    mainCategory: 'Nonfiksi',
    subCategory: 'Buku Pengembangan Diri',
    rating: '5.0',
    pages: '352 halaman',
    isbn: '978-073-5211-29-2',
    year: '2026',
    priceEbook: 62000,
    pricePrint: 108000,
    priceBundle: 148000,
    featuredHome: true,
    cover: 'atomic-habits.jpg',
    audiobook: {
      duration: '8j 25m',
    },
    synopsis: 'Kerangka praktis membangun kebiasaan baik dan menghilangkan kebiasaan buruk melalui perubahan kecil sebesar 1% setiap hari yang menghasilkan dampak luar biasa.'
  },
  {
    id: 'dev-2',
    title: 'Filosofi Teras',
    author: 'Henry Manampiring',
    mainCategory: 'Nonfiksi',
    subCategory: 'Buku Pengembangan Diri',
    rating: '4.9',
    pages: '344 halaman',
    isbn: '978-602-4125-18-9',
    year: '2026',
    priceEbook: 58000,
    pricePrint: 98000,
    priceBundle: 138000,
    featuredHome: false,
    cover: 'filosofi-teras.jpg',
    audiobook: {
      duration: '9j 18m',
    },
    synopsis: 'Pengantar filsafat Stoa Yunani-Romawi kuno yang dikemas relevan dan jenaka untuk membantu generasi modern mengatasi emosi negatif serta kecemasan berlebih.'
  },
  {
    id: 'dev-3',
    title: 'The Art of Solitude: Apa yang Kita Pikirkan Ketika Kita Sendirian',
    author: 'Desi Anwar',
    mainCategory: 'Nonfiksi',
    subCategory: 'Buku Pengembangan Diri',
    rating: '4.8',
    pages: '240 halaman',
    isbn: '978-602-0648-21-7',
    year: '2026',
    priceEbook: 52000,
    pricePrint: 88000,
    priceBundle: 128000,
    featuredHome: false,
    cover: 'the-art-of-solitude.jpg',
    audiobook: {
      duration: '6j 12m',
    },
    synopsis: 'Refleksi mendalam tentang seni menikmati kesendirian secara sadar sebagai ruang pemulihan batin, kreativitas, dan pengenalan diri yang sejati.'
  },
  {
    id: 'dev-4',
    title: 'Life Reset – Bertumbuh Dimulai Dari Sini',
    author: 'Senja Rindiani',
    mainCategory: 'Nonfiksi',
    subCategory: 'Buku Pengembangan Diri',
    rating: '4.8',
    pages: '208 halaman',
    isbn: '978-623-8412-18-2',
    year: '2026',
    priceEbook: 46000,
    pricePrint: 79000,
    priceBundle: 119000,
    featuredHome: false,
    cover: 'life-reset.jpg',
    audiobook: {
      duration: '5j 28m',
    },
    synopsis: 'Panduan menata ulang prioritas hidup, melepaskan kelelahan emosional, dan merancang langkah pertumbuhan personal yang realistis.'
  },
  {
    id: 'dev-5',
    title: 'Duduklah Bersamaku dan Izinkan Dirimu Tidak Mempertanyakan Banyak Hal',
    author: 'Senja Rindiani',
    mainCategory: 'Nonfiksi',
    subCategory: 'Buku Pengembangan Diri',
    rating: '4.9',
    pages: '182 halaman',
    isbn: '978-979-3330-36-5',
    year: '2026',
    priceEbook: 58000,
    pricePrint: 98000,
    priceBundle: 138000,
    featuredHome: false,
    cover: 'duduk-lah.jpg',
    audiobook: {
      duration: '10j 25m',
    },
    synopsis: 'Aku harap dengan membaca buku ini kamu tidak lagi merasa sendiri. Kamu tidak lagi merasa menjadi orang yang aneh. Kamu tidak lagi ragu untuk melakukan hal-hal yang selama ini kamu impikan. Aku harap kamu mendapatkan jawaban atas rasa takut terhadap masa depan yang selama ini menghantuimu.'
  },
  {
    id: 'dev-6',
    title: 'Hidup Sederhana',
    author: 'Desi Anwar',
    mainCategory: 'Nonfiksi',
    subCategory: 'Buku Pengembangan Diri',
    rating: '4.8',
    pages: '288 halaman',
    isbn: '978-187-6175-71-9',
    year: '2026',
    priceEbook: 50000,
    pricePrint: 88000,
    priceBundle: 128000,
    featuredHome: false,
    cover: 'hidup-sederhana.jpg',
    audiobook: {
      duration: '6j 12m',
    },
    synopsis: 'Pelajaran hidup tentang empati lintas batas, ketangguhan mental dalam perjalanan jauh, dan menemukan tujuan hidup yang lebih besar dari diri sendiri.'
  }
];

// 6 Testimonials matching user's exact 6 reviews
const TESTIMONIALS_DATA = [
  {
    name: 'Nadhira Putri',
    role: 'Penulis Buku',
    quote: 'Proses penyuntingan dan tata letak di Dime Publisher sangat teliti. Tim redaksinya membantu naskah perdana saya tampil rapi dengan desain sampul yang berkelas dan ber-ISBN resmi.'
  },
  {
    name: 'Rizky Ramadhan',
    role: 'Mahasiswa & Pembaca',
    quote: 'Kualitas kertas bookpaper dan tipografi buku terbitan Dime Publisher sangat nyaman di mata. Pilihan judul-judul fiksinya selalu punya kedalaman cerita yang membekas.'
  },
  {
    name: 'Dimas Pratama',
    role: 'Penulis Buku',
    quote: 'Komunikasi selama proses penerbitan sangat transparan dari awal kontrak hingga buku siap edar. Sangat merekomendasikan Dime Publisher bagi penulis yang mengutamakan kualitas.'
  },
  {
    name: 'Ayu Dewi',
    role: 'Penulis Buku',
    quote: 'Kurasi judul-judul nonfiksi dan pengembangan diri di Dime Publisher sangat relevan dengan kebutuhan pembaca profesional masa kini. Tampilan katalog dan proses pemesanannya praktis.'
  },
  {
    name: 'Dimas Sanjaya',
    role: 'Pembaca Buku',
    quote: 'Pengiriman buku cetak cepat dengan pengemasan yang rapi dan aman. Kualitas cetak, ketebalan kertas, dan konsistensi tipografinya terasa sangat profesional.'
  },
  {
    name: 'Jean Kalvin',
    role: 'Mahasiwa & Pembaca',
    quote: 'Dime Publisher menghadirkan standar penerbitan independen yang segar dan kredibel—menjembatani penulis berkualitas dengan pembaca yang menghargai kedalaman gagasan.'
  }
];

// 5 Blog Articles
const BLOGS_DATA = [
  {
    id: 'blog-1',
    category: 'Pengumuman Redaksi',
    date: '18 November 2026',
    readTime: '3 mnt baca',
    cover: 'assets/element-1814266570-1796881438006.jpg',
    title: 'Dime Publisher Membuka Seleksi Naskah Novel, Komik & Nonfiksi Periode Akhir Tahun',
    summary: 'Kesempatan bagi para penulis Indonesia untuk menerbitkan karya terbaiknya melalui jalur kurasi bebas biaya terbit dan distribusi nasional.',
    body: [
      'Dime Publisher resmi membuka penerimaan naskah periode akhir tahun untuk lini Buku Novel, Buku Komik, Biografi & Autobiografi, serta Pengembangan Diri. Program ini dirancang untuk membuka akses terbit yang lebih adil bagi penulis baru maupun berpengalaman yang mengutamakan kedalaman gagasan.',
      'Naskah yang lolos kurasi dewan redaksi akan melalui tahapan penyuntingan substantif, proofreading, perancangan sampul, serta tata letak isi tanpa biaya produksi di awal. Setiap judul yang terbit juga didaftarkan untuk ISBN dan KDT resmi Perpustakaan Nasional RI.',
      'Selain edisi cetak berbahan bookpaper 72 gsm, karya terpilih berpeluang masuk ke kanal digital dan skema royalti transparan 15%–20%. Penulis cukup menyiapkan naskah rapi (.doc/.docx), sinopsis maksimal satu halaman, dan biodata singkat melalui halaman Contact.'
    ].join('\n\n')
  },
  {
    id: 'blog-2',
    category: 'Panduan Penulis',
    date: '14 November 2026',
    readTime: '5 mnt baca',
    cover: 'assets/element-1632111023-1796881455167.jpg',
    title: '5 Tips Menyusun Naskah Buku Perdana Agar Lolos Kurasi Redaksi',
    summary: 'Panduan praktis menyiapkan sinopsis yang memikat, merapikan struktur bab, dan menghindari kesalahan umum sebelum mengirim naskah.',
    body: [
      'Menyelesaikan naskah pertama adalah pencapaian besar, tetapi tahap yang menentukan apakah sebuah buku siap terbit justru dimulai setelah draf rampung. Dalam proses kurasi redaksi di Dime Publisher, editor tidak hanya menilai keindahan kalimat, melainkan juga keutuhan gagasan dan kesiapan naskah untuk dibaca khalayak luas.',
      'Pertama, susun sinopsis utuh maksimal satu halaman yang menjawab tiga hal: siapa tokoh atau fokus utamanya, konflik atau masalah inti yang diangkat, serta penyelesaian yang membuat cerita atau argumen terasa tuntas. Hindari ringkasan yang terlalu bertele-tele atau justru menggantung tanpa arah.',
      'Kedua, rapikan struktur bab dan konsistensi istilah sejak awal. Untuk naskah fiksi, pastikan alur waktu, sudut pandang, dan karakterisasi tidak berubah mendadak; untuk nonfiksi, pastikan setiap subbab memiliki benang merah yang jelas menuju kesimpulan.',
      'Ketiga, patuhi standar tata tulis dasar sebelum mengirim berkas: gunakan format .doc atau .docx berukuran A4, huruf Times New Roman atau Georgia 12 pt, serta spasi 1,5. Kerapian teknis membantu tim redaksi fokus menilai substansi karya Anda.',
      'Keempat, lakukan swasunting minimal dua putaran—baca ulang dengan suara pelan untuk menangkap repetisi kata, typo, atau kalimat yang terlalu panjang. Terakhir, sertakan biodata singkat yang relevan agar redaksi memahami konteks kepenulisan Anda.'
    ].join('\n\n')
  },
  {
    id: 'blog-3',
    category: 'Wawasan Literasi',
    date: '9 November 2026',
    readTime: '4 mnt baca',
    cover: 'assets/element-891071207-1796881486754.jpg',
    title: 'Mengenal Pentingnya ISBN dan Hak Cipta bagi Penulis Buku',
    summary: 'Penjelasan lengkap mengenai fungsi International Standard Book Number (ISBN) dalam melindungi identitas buku serta memperluas distribusi.',
    body: [ 
      'Bagi penulis maupun penerbit independen, ISBN (International Standard Book Number) sering dianggap sekadar deretan angka di bagian belakang sampul. Padahal, nomor ini adalah identitas bibliografis resmi yang membedakan satu judul, format, dan cetakan buku dari karya lainnya di tingkat global.',
      'Melalui pendaftaran ISBN dan KDT resmi di Perpustakaan Nasional RI, metadata buku Anda tercatat secara baku—mulai dari judul, nama penulis, penerbit, hingga edisi. Hal ini mempermudah proses katalogisasi di toko buku, arsip digital, maupun perpustakaan.',
      'Meski demikian, penting untuk membedakan fungsi ISBN dan hak cipta. Hak cipta melekat secara otomatis sejak karya diwujudkan dalam bentuk nyata, namun pencatatan resmi serta kontrak penerbitan yang transparan memperkuat posisi hukum penulis ketika terjadi sengketa atau adaptasi karya.',
      'Di Dime Publisher, setiap judul yang diterbitkan melalui jalur kurasi maupun paket penerbitan dilengkapi kejelasan hak dan pembagian royalti yang terdokumentasi sehingga penulis dapat berkarya dengan lebih tenang.'
    ].join('\n\n')
  },
  {
    id: 'blog-4',
    category: 'Rekomendasi Bacaan',
    date: '4 November 2026',
    readTime: '3 mnt baca',
    cover: 'assets/element-698805475-1796881599786.jpg',
    title: 'Rekomendasi Bacaan Fiksi & Biografi Pilihan untuk Akhir Pekan',
    summary: 'Kurasi judul-judul pilihan mulai dari novel sastra hingga kisah biografi tokoh inspiratif yang layak masuk rak koleksi Anda.',
    body: [
      'Akhir pekan sering kali menjadi jeda paling jujur untuk menepi dari notifikasi dan membaca ulang apa yang benar-benar penting. Di katalog Dime Publisher, kami mengelompokkan kurasi akhir pekan ke dalam dua suasana: empati naratif lewat fiksi dan ketajaman perspektif lewat biografi.',
      'Untuk lini fiksi, judul-judul seperti To Kill a Mockingbird, Pride and Prejudice, serta karya sastra lokal seperti Serangkai dan Perempuan yang Menangis kepada Bulan Hitam menawarkan kedalaman karakter yang bertahan lama setelah halaman terakhir ditutup.',
      'Sementara itu, bagi pembaca yang ingin menyelami rekam jejak sejarah dan keputusan manusia di balik peristiwa besar, biografi seperti Ayah…: Kisah Buya Hamka, Dari Penjara Ke Penjara, dan The Motorcycle Diaries menghadirkan pelajaran tentang integritas serta keberanian.',
      'Anda dapat menyesuaikan pilihan format—baik edisi cetak softcover, e-book, maupun bundling—sesuai ritme membaca Anda di rumah maupun saat bepergian.'
    ].join('\n\n')
  },
  {
    id: 'blog-5',
    category: 'Di Balik Layar',
    date: '29 Oktober 2026',
    readTime: '4 mnt baca',
    cover: 'assets/element-1957162580-1796881373690.jpg',
    title: 'Di Balik Layar Proses Desain Sampul dan Tata Letak Buku yang Nyaman Dibaca',
    summary: 'Bagaimana tim kreatif kami memilih jenis huruf, margin halaman, dan visual sampul agar selaras dengan jiwa cerita di dalam buku.',
    body: [
      'Sampul buku adalah janji pertama kepada pembaca, sementara tata letak isi adalah bukti apakah janji itu ditepati. Di ruang produksi Dime Publisher, perancangan visual selalu berangkat dari diskusi isi naskah—bukan sekadar mengejar tren warna.',
      'Untuk bagian dalam, kami memilih tipografi yang memiliki keterbacaan tinggi pada sesi panjang, mengatur margin yang cukup lega agar ibu jari tidak menutupi teks, serta menjaga konsistensi running head dan nomor halaman.',
      'Pemilihan kertas bookpaper 72 gsm bernuansa gading hangat juga berperan besar mengurangi pantulan cahaya sehingga mata tidak cepat lelah. Pada akhirnya, desain yang baik terasa "tidak terlihat": pembaca larut dalam gagasan tanpa terganggu oleh teknis halaman.'
    ].join('\n\n')
  }
];

function formatRupiah(num) {
  return 'Rp' + num.toLocaleString('id-ID');
}

// Persistent Cart State
let cart = [];
try {
  const saved = localStorage.getItem('dime_publisher_cart');
  if (saved) cart = JSON.parse(saved);
} catch (e) {}

function saveCart() {
  try {
    localStorage.setItem('dime_publisher_cart', JSON.stringify(cart));
  } catch (e) {}
  updateCartBadge();
}

function updateCartBadge() {
  const badge = document.getElementById('cart-badge');
  if (!badge) return;
  const totalQty = cart.reduce((sum, item) => sum + item.qty, 0);
  badge.textContent = totalQty;
}

function addToCart(bookId, format, price) {
  const book = BOOKS_CATALOG.find(b => b.id === bookId);
  if (!book) return;
  const key = `${bookId}-${format}`;
  const existing = cart.find(item => item.key === key);
  if (existing) {
    existing.qty += 1;
  } else {
    cart.push({ key, title: book.title, author: book.author, format, price, qty: 1 });
  }
  saveCart();
  toggleCartDrawer(true);
}

function removeFromCart(key) {
  cart = cart.filter(item => item.key !== key);
  saveCart();
  renderCart();
}

function renderCart() {
  const container = document.getElementById('cart-items');
  const totalEl = document.getElementById('cart-total');
  if (!container || !totalEl) return;

  if (cart.length === 0) {
    container.innerHTML = `<p class="text-sm text-[#132535]/60 text-center py-12">Keranjang belanja masih kosong. Pilih buku dari katalog untuk mulai memesan.</p>`;
    totalEl.textContent = 'Rp0';
    return;
  }

  let total = 0;
  container.innerHTML = cart.map(item => {
    total += item.price * item.qty;
    return `
      <div class="bg-white p-3.5 rounded-2xl border border-[#132535]/10 flex items-center justify-between gap-3">
        <div>
          <h4 class="font-bold text-sm text-[#132535]">${item.title}</h4>
          <p class="text-xs text-[#132535]/65">${item.format} • ${item.qty}x ${formatRupiah(item.price)}</p>
        </div>
        <button onclick="removeFromCart('${item.key}')" class="text-xs font-bold text-[#D95E59] hover:underline">Hapus</button>
      </div>
    `;
  }).join('');
  totalEl.textContent = formatRupiah(total);
}

function buildWhatsAppOrderText(items, totalText, method) {
  const lines = items.map((item, idx) =>
    `${idx + 1}. ${item.title} (${item.format}) — ${item.qty}x ${formatRupiah(item.price)} = ${formatRupiah(item.price * item.qty)}`
  );
  return [
    'Halo Dime Publisher, saya ingin memesan buku:',
    '',
    ...lines,
    '',
    `Total Pembayaran: ${totalText}`,
    `Metode Pembayaran: ${method}`
  ].join('\n');
}

function processCheckout() {
  const feedback = document.getElementById('checkout-feedback');
  const method = document.getElementById('checkout-method').value;
  if (!feedback) return;
  if (cart.length === 0) {
    feedback.classList.remove('hidden');
    feedback.textContent = 'Silakan tambahkan minimal satu buku ke keranjang terlebih dahulu.';
    return;
  }

  const totalNum = cart.reduce((sum, item) => sum + item.price * item.qty, 0);
  const totalText = formatRupiah(totalNum);
  const waText = buildWhatsAppOrderText(cart, totalText, method);
  const waUrl = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(waText)}`;

  window.open(waUrl, '_blank', 'noopener,noreferrer');
  
  feedback.classList.remove('hidden');
  feedback.innerHTML = `<strong>Dialihkan ke WhatsApp (${WHATSAPP_NUMBER})!</strong> Total tagihan <strong>${totalText}</strong> via <strong>${method}</strong>. <a href="${waUrl}" target="_blank" rel="noopener noreferrer" class="underline font-bold text-[#7E7524]">Buka ulang WhatsApp</a> bila belum terbuka otomatis.`;
  
  cart = [];
  saveCart();
  renderCart();
}

// Book Detail Modal
function openBookModal(bookId) {
  const book = BOOKS_CATALOG.find(b => b.id === bookId);
  if (!book) return;

  const modal = document.getElementById('book-modal');
  const content = document.getElementById('book-modal-content');
  if (!modal || !content) return;

  content.innerHTML = `
  <div class="sticky top-0 z-20 flex justify-end -mt-2 -mr-2 mb-2 pointer-events-none">
    <button onclick="closeBookModal()" class="pointer-events-auto w-9 h-9 rounded-xl bg-[#F2EFEA] hover:bg-[#2C2B29] hover:text-white flex items-center justify-center font-bold shadow border border-[#132535]/10" >✕</button>
  </div>
    <div class="grid sm:grid-cols-12 gap-6 items-start">
      <div class="sm:col-span-5 max-w-[200px] mx-auto w-full">
        <div class="book-3d rounded-lg overflow-hidden">
          <img src="${book.cover}" alt="${book.title}" class="w-full h-auto block rounded-lg" />
        </div>
      </div>
      <div class="sm:col-span-7 space-y-4">
        <div class="flex flex-wrap items-center gap-2">
          <span class="px-3 py-1 rounded-full bg-[#7E7524]/15 text-[#7E7524] text-xs font-bold">${book.mainCategory}</span>
          <span class="px-3 py-1 rounded-full bg-[#F2EFEA] text-[#132535] text-xs font-semibold">${book.subCategory}</span>
        </div>
        <h3 class="font-serif-display text-2xl sm:text-3xl font-bold text-[#132535] leading-snug">${book.title}</h3>
        <p class="text-sm font-semibold text-[#132535]/75">Penulis: ${book.author} • ★ ${book.rating}</p>
        <p class="text-xs sm:text-sm text-[#132535]/80 leading-relaxed">${book.synopsis}</p>
        
        <div class="bg-[#F2EFEA] rounded-2xl p-4 text-xs space-y-1.5 text-[#132535]/85">
          <p><strong>ISBN Resmi:</strong> ${book.isbn}</p>
          <p><strong>Spesifikasi:</strong> 13 x 19 cm • ${book.pages} • Bookpaper 72 gsm</p>
          <p><strong>Tahun Terbit:</strong> ${book.year}</p>
        </div>

        <div class="space-y-2 pt-1">
          <p class="text-xs font-bold uppercase tracking-wider text-[#132535]/65">Pilih Format Pembelian:</p>
          <div class="grid grid-cols-3 gap-2">
            <button onclick="addToCart('${book.id}', 'E-Book', ${book.priceEbook}); closeBookModal();" class="p-2.5 rounded-xl border border-[#132535]/15 hover:border-[#7E7524] bg-white text-center transition-all">
              <span class="block text-[11px] text-[#132535]/65">E-Book</span>
              <span class="font-bold text-xs text-[#132535]">${formatRupiah(book.priceEbook)}</span>
            </button>
            <button onclick="addToCart('${book.id}', 'Softcover', ${book.pricePrint}); closeBookModal();" class="p-2.5 rounded-xl border-2 border-[#7E7524] bg-[#7E7524]/10 text-center transition-all">
              <span class="block text-[11px] text-[#7E7524] font-semibold">Softcover</span>
              <span class="font-bold text-xs text-[#132535]">${formatRupiah(book.pricePrint)}</span>
            </button>
            <button onclick="addToCart('${book.id}', 'Bundling Spesial', ${book.priceBundle}); closeBookModal();" class="p-2.5 rounded-xl border border-[#132535]/15 hover:border-[#7E7524] bg-white text-center transition-all">
              <span class="block text-[11px] text-[#132535]/65">Bundling</span>
              <span class="font-bold text-xs text-[#132535]">${formatRupiah(book.priceBundle)}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  `;
  modal.classList.remove('hidden');
  modal.classList.add('flex');
}

function closeBookModal() {
  const modal = document.getElementById('book-modal');
  if (modal) {
    modal.classList.add('hidden');
    modal.classList.remove('flex');
  }
}

// Drawers & Modals
function toggleInfoDrawer(open) {
  const drawer = document.getElementById('info-drawer');
  const backdrop = document.getElementById('info-drawer-backdrop');
  if (!drawer || !backdrop) return;
  if (open) {
    backdrop.classList.remove('hidden');
    drawer.classList.remove('translate-x-full');
  } else {
    backdrop.classList.add('hidden');
    drawer.classList.add('translate-x-full');
  }
}

function toggleCartDrawer(open) {
  const drawer = document.getElementById('cart-drawer');
  const backdrop = document.getElementById('cart-backdrop');
  if (!drawer || !backdrop) return;
  if (open) {
    backdrop.classList.remove('hidden');
    drawer.classList.remove('translate-x-full');
    renderCart();
  } else {
    backdrop.classList.add('hidden');
    drawer.classList.add('translate-x-full');
  }
}

function openSearchModal() {
  const modal = document.getElementById('search-modal');
  if (!modal) return;
  modal.classList.remove('hidden');
  modal.classList.add('flex');
  const inp = document.getElementById('quick-search-input');
  if (inp) {
    inp.focus();
    handleQuickSearch('');
  }
}

function closeSearchModal() {
  const modal = document.getElementById('search-modal');
  if (!modal) return;
  modal.classList.add('hidden');
  modal.classList.remove('flex');
}

function handleQuickSearch(query) {
  const q = query.toLowerCase().trim();
  const container = document.getElementById('quick-search-results');
  if (!container) return;
  const results = BOOKS_CATALOG.filter(b =>
    b.title.toLowerCase().includes(q) ||
    b.author.toLowerCase().includes(q) ||
    b.subCategory.toLowerCase().includes(q)
  ).slice(0, 8);

  container.innerHTML = results.map(b => `
    <div onclick="closeSearchModal(); openBookModal('${b.id}')" class="p-3 rounded-xl bg-white hover:bg-[#F2EFEA] border border-[#132535]/10 cursor-pointer flex items-center justify-between gap-3">
      <div class="flex items-center gap-3">
        <img src="${b.cover}" alt="${b.title}" class="w-9 h-12 object-cover rounded shadow-xs" />
        <div>
          <p class="font-bold text-sm text-[#132535] line-clamp-1">${b.title}</p>
          <p class="text-xs text-[#132535]/65">${b.author} • ${b.subCategory}</p>
        </div>
      </div>
      <span class="text-xs font-bold text-[#7E7524] shrink-0">${formatRupiah(b.pricePrint)}</span>
    </div>
  `).join('');
}

// Inject Shared Header, Right Utility Bar, Footer & Modals on Every Separate HTML Page
function renderSharedChrome(activePage) {
  const navItems = [
    { id: 'home', label: 'Home', href: 'index.html' },
    { id: 'books', label: 'Books Catalog', href: 'books.html' },
    { id: 'services', label: 'Publishing Services', href: 'publishing-services.html' },
    { id: 'blogs', label: 'Blogs', href: 'blogs.html' },
    { id: 'about', label: 'About Us', href: 'about.html' },
    { id: 'contact', label: 'Contact', href: 'contact.html' }
  ];

  const headerEl = document.getElementById('site-header');
  if (headerEl) {
    headerEl.innerHTML = `
      <header class="sticky top-0 z-40 bg-[#2C2B29]/95 backdrop-blur-md text-white border-b border-white/10 shadow-md">
        <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between gap-4">
          <a href="index.html" class="flex items-center gap-3.5 group focus:outline-none">
            <div class="w-11 h-11 rounded-xl bg-[#FAF8F5] p-1.5 flex items-center justify-center shadow-inner transition-transform duration-300 group-hover:scale-105">
              <svg viewBox="0 0 100 100" class="w-full h-full" fill="none" xmlns="http://www.w3.org/2000/svg" aria-label="Logo Dime Publisher">
                <circle cx="50" cy="50" r="44" stroke="#132535" stroke-width="4.5"/>
                <circle cx="50" cy="50" r="37" stroke="#7E7524" stroke-width="2.5" stroke-dasharray="3 2"/>
                <path d="M24 64C32 61 42 62 50 68C58 62 68 61 76 64V38C68 35 58 36 50 42C42 36 32 35 24 38V64Z" stroke="#132535" stroke-width="3.5" stroke-linejoin="round" fill="#FAF8F5"/>
                <path d="M50 42V68" stroke="#7E7524" stroke-width="3" stroke-linecap="round"/>
                <path d="M40 52C44 43 52 34 65 29C60 36 57 42 56 49C51 47 46 49 40 52Z" fill="#7E7524"/>
                <path d="M36 30C42 33 47 38 50 44C44 42 38 38 36 30Z" fill="#132535"/>
              </svg>
            </div>
            <div class="flex flex-col">
              <span class="font-serif-display text-xl sm:text-2xl font-bold tracking-wide text-white leading-none">
                Dime Publisher
              </span>
              <span class="text-[10px] uppercase tracking-[0.22em] text-[#9B9030] font-semibold mt-1">
                Small Coin, Big Thoughts
              </span>
            </div>
          </a>

          <nav class="hidden lg:flex items-center gap-6 text-sm font-medium">
            ${navItems.map(item => `
              <a href="${item.href}" class="${activePage === item.id
                ? 'text-white font-semibold py-1.5 border-b-2 border-[#7E7524]'
                : 'text-white/85 hover:text-white py-1.5 border-b-2 border-transparent hover:border-[#7E7524]/60 transition-colors'}">
                ${item.label}
              </a>
            `).join('')}
          </nav>

          <div class="flex items-center gap-2.5 sm:gap-3">
            <button onclick="toggleCartDrawer(true)" class="relative p-2.5 rounded-xl bg-white/10 hover:bg-white/20 text-white transition-colors" aria-label="Keranjang Pesanan">
              <svg class="w-5 h-5" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z"/>
              </svg>
              <span id="cart-badge" class="absolute -top-1 -right-1 w-5 h-5 rounded-full bg-[#7E7524] text-white text-[11px] font-bold flex items-center justify-center shadow">0</span>
            </button>

            <a href="contact.html" class="hidden sm:inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#7E7524] hover:bg-[#9B9030] text-white text-sm font-semibold transition-all shadow-sm">
              <span>Kirim Naskah</span>
              <span aria-hidden="true">→</span>
            </a>

            <button onclick="toggleInfoDrawer(true)" class="p-2.5 sm:px-3.5 sm:py-2.5 rounded-xl bg-[#7E7524] hover:bg-[#635C1B] text-white transition-colors flex items-center gap-2" aria-label="Menu & Kontak Resmi">
              <svg class="w-5 h-5" fill="none" stroke="currentColor" stroke-width="2.2" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" d="M4 6h16M4 12h16M4 18h16"/>
              </svg>
            </button>
          </div>
        </div>
      </header>

      <!-- Right Utility Vertical Bar -->
      <aside class="hidden xl:flex fixed right-0 top-20 bottom-0 w-12 bg-[#7E7524] text-white z-30 flex-col items-center justify-between py-8 border-l border-white/15 shadow-lg">
        <div class="w-1.5 h-1.5 rounded-full bg-white/60"></div>
        <a href="contact.html" class="vertical-text text-xs font-bold tracking-[0.28em] uppercase text-white hover:text-[#FAF8F5] transition-colors py-4">
          REGISTER / NASKAH
        </a>
        <button onclick="openSearchModal()" class="w-9 h-9 rounded-full bg-white text-[#132535] hover:bg-[#FAF8F5] flex items-center justify-center shadow-md transition-transform hover:scale-105" title="Cari Buku">
          <svg class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="2.5" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" d="M21 21l-4.35-4.35M17 11a6 6 0 11-12 0 6 6 0 0112 0z"/>
          </svg>
        </button>
      </aside>
    `;
  }

  const footerEl = document.getElementById('site-footer');
  if (footerEl) {
    footerEl.innerHTML = `
      <footer class="bg-[#2C2B29] text-white pt-16 pb-10 xl:pr-12 border-t border-white/10">
        <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div class="grid sm:grid-cols-2 lg:grid-cols-4 gap-10 pb-12 border-b border-white/10">
            <div class="space-y-4">
              <div class="flex items-center gap-3">
                <div class="w-9 h-9 rounded-lg bg-[#FAF8F5] p-1 flex items-center justify-center">
                  <svg viewBox="0 0 100 100" class="w-full h-full" fill="none">
                    <circle cx="50" cy="50" r="44" stroke="#132535" stroke-width="5"/>
                    <path d="M24 64C32 61 42 62 50 68C58 62 68 61 76 64V38C68 35 58 36 50 42C42 36 32 35 24 38V64Z" stroke="#132535" stroke-width="4" fill="#FAF8F5"/>
                    <path d="M40 52C44 43 52 34 65 29C60 36 57 42 56 49C51 47 46 49 40 52Z" fill="#7E7524"/>
                  </svg>
                </div>
                <span class="font-serif-display text-xl font-bold text-white">Dime Publisher</span>
              </div>
              <p class="text-xs sm:text-sm text-white/75 leading-relaxed">
                Penerbit buku independen yang menghadirkan karya fiksi dan nonfiksi berkualitas dengan standar editorial profesional. <em class="text-[#9B9030]">“Small Coin, Big Thoughts”</em>
              </p>
            </div>

            <div>
              <h4 class="font-serif-display text-base font-bold text-white mb-4">Navigasi Halaman</h4>
              <ul class="space-y-2.5 text-xs sm:text-sm text-white/70">
                ${navItems.map(item => `
                  <li><a href="${item.href}" class="hover:text-[#9B9030] transition-colors">${item.label}</a></li>
                `).join('')}
              </ul>
            </div>

            <div>
              <h4 class="font-serif-display text-base font-bold text-white mb-4">Kategori Katalog</h4>
              <ul class="space-y-2.5 text-xs sm:text-sm text-white/70">
                <li><a href="books.html?cat=Buku Novel" class="hover:text-[#9B9030] transition-colors">Fiksi — Buku Novel</a></li>
                <li><a href="books.html?cat=Buku Komik" class="hover:text-[#9B9030] transition-colors">Fiksi — Buku Komik</a></li>
                <li><a href="books.html?cat=Buku Biografi & Autobiografi" class="hover:text-[#9B9030] transition-colors">Nonfiksi — Biografi & Autobiografi</a></li>
                <li><a href="books.html?cat=Buku Pengembangan Diri" class="hover:text-[#9B9030] transition-colors">Nonfiksi — Pengembangan Diri</a></li>
              </ul>
            </div>

            <div>
              <h4 class="font-serif-display text-base font-bold text-white mb-4">Contact Us</h4>
              <ul class="space-y-2.5 text-xs sm:text-sm text-white/75">
                <li>Jl. Slamet Riyadi No. 142, Sukoharjo, Jawa Tengah</li>
                <li>Email: <span class="text-white">dimepublisher@gmail.com</span></li>
                <li>Telepon / WA: <span class="text-white">+62 812-2646-0973</span></li>
                <li>Jam Operasional: Senin – Jumat, 09.00 – 17.00 WIB</li>
              </ul>
            </div>
          </div>

          <div class="pt-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-white/60">
            <p>© 2026 Dime Publisher | “Small Coin, Big Thoughts”</p>
            <p>Jl. Slamet Riyadi No. 142, Sukoharjo, Jawa Tengah</p>
          </div>
        </div>
      </footer>

      <!-- Slide-Out Drawer Kontak & Navigasi Mobile -->
      <div id="info-drawer-backdrop" onclick="toggleInfoDrawer(false)" class="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 hidden"></div>
      <div id="info-drawer" class="fixed top-0 right-0 bottom-0 w-full max-w-sm bg-[#FAF8F5] text-[#132535] z-50 transform translate-x-full transition-transform duration-300 shadow-2xl p-7 flex flex-col justify-between overflow-y-auto">
        <div>
          <div class="flex items-center justify-between pb-5 border-b border-[#132535]/10">
            <span class="font-serif-display text-xl font-bold text-[#132535]">Dime Publisher</span>
            <button onclick="toggleInfoDrawer(false)" class="w-9 h-9 rounded-xl bg-[#F2EFEA] hover:bg-[#132535] hover:text-white flex items-center justify-center transition-colors">✕</button>
          </div>

          <nav class="mt-6 space-y-1.5 lg:hidden pb-6 border-b border-[#132535]/10">
            ${navItems.map(item => `
              <a href="${item.href}" class="block py-2 px-3 rounded-lg font-semibold ${activePage === item.id ? 'bg-[#7E7524] text-white' : 'hover:bg-[#F2EFEA]'}">${item.label}</a>
            `).join('')}
          </nav>

          <div class="mt-6 space-y-5">
            <div>
              <p class="text-xs font-bold uppercase tracking-wider text-[#7E7524]">Telepon / WhatsApp</p>
              <p class="text-sm font-semibold text-[#132535] mt-1">+62 812-2646-0973</p>
            </div>
            <div>
              <p class="text-xs font-bold uppercase tracking-wider text-[#7E7524]">Email Resmi</p>
              <p class="text-sm font-semibold text-[#132535] mt-1">dimepublisher@gmail.com</p>
            </div>
            <div>
              <p class="text-xs font-bold uppercase tracking-wider text-[#7E7524]">Alamat Kantor</p>
              <p class="text-sm text-[#132535]/85 mt-1 leading-relaxed">Jl. Slamet Riyadi No. 142, Sukoharjo, Jawa Tengah</p>
            </div>
          </div>
        </div>
        <a href="contact.html" class="mt-8 block w-full py-3.5 rounded-xl bg-[#7E7524] hover:bg-[#635C1B] text-white text-center text-xs font-bold uppercase tracking-wider shadow">
          Kirim Naskah / Hubungi Kami
        </a>
      </div>

      <!-- Book Detail Modal -->
      <div id="book-modal" class="fixed inset-0 bg-black/65 backdrop-blur-sm z-50 hidden items-center justify-center p-4 overflow-y-auto">
        <div class="bg-[#FAF8F5] rounded-3xl max-w-2xl w-full p-6 sm:p-8 shadow-2xl border border-[#132535]/10 relative fade-in my-8" id="book-modal-content"></div>
      </div>

      <!-- Quick Search Modal -->
      <div id="search-modal" class="fixed inset-0 bg-black/65 backdrop-blur-sm z-50 hidden items-start justify-center pt-20 p-4">
        <div class="bg-[#FAF8F5] rounded-3xl max-w-xl w-full p-6 shadow-2xl border border-[#132535]/10 fade-in">
          <div class="flex items-center justify-between mb-4">
            <span class="text-xs font-bold uppercase tracking-wider text-[#7E7524]">Pencarian Cepat Katalog Buku</span>
            <button onclick="closeSearchModal()" class="text-sm font-bold text-[#132535]/60 hover:text-[#132535]">✕</button>
          </div>
          <input type="text" id="quick-search-input" oninput="handleQuickSearch(this.value)" placeholder="Ketik judul buku, penulis, atau kategori..." class="w-full px-4 py-3 rounded-xl bg-white border border-[#132535]/15 text-sm focus:outline-none focus:border-[#7E7524]" />
          <div id="quick-search-results" class="mt-4 space-y-2.5 max-h-72 overflow-y-auto"></div>
        </div>
      </div>

      <!-- Cart Drawer -->
      <div id="cart-backdrop" onclick="toggleCartDrawer(false)" class="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 hidden"></div>
      <div id="cart-drawer" class="fixed top-0 right-0 bottom-0 w-full max-w-md bg-[#FAF8F5] text-[#132535] z-50 transform translate-x-full transition-transform duration-300 shadow-2xl p-6 flex flex-col justify-between">
        <div class="flex items-center justify-between pb-4 border-b border-[#132535]/10">
          <h3 class="font-serif-display text-xl font-bold">Keranjang Pesanan</h3>
          <button onclick="toggleCartDrawer(false)" class="w-8 h-8 rounded-lg bg-[#F2EFEA] flex items-center justify-center">✕</button>
        </div>
        <div id="cart-items" class="flex-1 overflow-y-auto py-4 space-y-3"></div>
        <div class="pt-4 border-t border-[#132535]/10 space-y-4">
          <div class="flex items-center justify-between">
            <span class="text-sm text-[#132535]/70">Total Pembayaran</span>
            <span id="cart-total" class="font-serif-display text-xl font-bold text-[#132535]">Rp0</span>
          </div>
          <div>
            <label class="block text-xs font-bold uppercase tracking-wider text-[#132535]/70 mb-1.5">Metode Pembayaran</label>
            <select id="checkout-method" class="w-full px-3.5 py-2.5 rounded-xl bg-white border border-[#132535]/15 text-xs font-semibold">
              <option value="QRIS (GoPay / OVO / Dana / ShopeePay)">QRIS (GoPay / OVO / Dana / ShopeePay)</option>
              <option value="Transfer Bank / Virtual Account (BCA, BRI, BNI, Mandiri)">Transfer Bank / Virtual Account (BCA, BRI, BNI, Mandiri)</option>
            </select>
          </div>
          <button onclick="processCheckout()" class="w-full py-3.5 rounded-xl bg-[#7E7524] hover:bg-[#635C1B] text-white text-xs font-bold uppercase tracking-wider shadow">
            Buat Pesanan Sekarang
          </button>
          <div id="checkout-feedback" class="hidden p-3.5 rounded-xl bg-[#7E7524]/15 border border-[#7E7524] text-xs text-[#132535] leading-relaxed"></div>
        </div>
      </div>
    `;
  }

  updateCartBadge();
}

// Escape key closes active modals/drawers
window.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') {
    closeBookModal();
    closeSearchModal();
    toggleInfoDrawer(false);
    toggleCartDrawer(false);
  }
});
