# Design System: Color Palette — Jualin

Dokumen ini menetapkan standar penggunaan warna resmi untuk platform **Jualin** (*Platform Jual Beli Mahasiswa — Dari Mahasiswa untuk Mahasiswa*). Palet warna ini dirancang untuk merepresentasikan karakter merek yang **playful, ramah, kreatif, energik, namun tetap tepercaya** bagi kalangan mahasiswa.

---

## 1. Palet Warna Utama (Core Brand Palette)

Palet utama memadukan warna ungu yang melambangkan kreativitas dan kepercayaan dengan warna pink cerah yang memberikan kesan muda, dinamis, dan bersahabat.

| Nama Token | Preview / Peran | Kode Hex | Kode RGB | Catatan & Karakter |
| :--- | :--- | :--- | :--- | :--- |
| **Brand Purple (Primary)** | Warna Utama Merek | `#5E369C` | `rgb(94, 54, 156)` | Warna ungu utama yang telah disesuaikan untuk identitas merek, toga maskot, teks utama logo (*"jual"*), dan tombol aksi utama. *(Referensi awal: `#5E35B1`)* |
| **Brand Pink (Accent)** | Warna Aksen Utama | `#EC407A` | `rgb(236, 64, 122)` | Warna badan maskot dan akhiran logo (*"in"*). Digunakan untuk menarik perhatian pada promo, badge diskon, dan elemen interaktif. |
| **Soft Orchid (Secondary)** | Warna Pendukung | `#CE93D8` | `rgb(206, 147, 216)` | Ungu medium yang lembut untuk elemen dekoratif, ilustrasi sekunder, status *hover*, atau border aktif. |
| **Pastel Lilac (Surface Tint)** | Latar Lembut / Highlight | `#E1BEEF` | `rgb(225, 190, 239)` | Ungu pastel sangat muda untuk latar belakang *card* sorotan, *chip* kategori, bayangan maskot, dan area notifikasi ringan. |

---

## 2. Warna Pendukung & Netral (Supporting & Neutrals)

Untuk menjaga keterbacaan (readability) dan keseimbangan visual pada antarmuka website maupun aplikasi *mobile*, palet utama dilengkapi dengan warna netral dan aksen hangat dari maskot:

| Nama Token | Peran UI | Kode Hex | Kode RGB | Penggunaan |
| :--- | :--- | :--- | :--- | :--- |
| **Pure White** | Background Utama | `#FFFFFF` | `rgb(255, 255, 255)` | Latar belakang utama halaman, modal, dan permukaan *card* produk. |
| **Soft Canvas** | Background Sekunder | `#FAF7FC` | `rgb(250, 247, 252)` | Latar belakang section alternatif dengan sentuhan *tint* ungu yang sangat halus. |
| **Deep Plum** | Teks Utama (Heading & Body) | `#1F1235` | `rgb(31, 18, 53)` | Pengganti hitam pekat agar tipografi terasa lebih harmonis dan lembut di mata. |
| **Muted Violet** | Teks Sekunder & Placeholder | `#6E5D85` | `rgb(110, 93, 133)` | Deskripsi produk, label waktu unggah, *subtitle*, dan teks non-aktif. |
| **Subtle Border** | Garis Pembatas | `#EAE2F2` | `rgb(234, 226, 242)` | Garis pemisah (*divider*), *outline* input form, dan tepi *card*. |
| **Kraft Warmth** | Aksen Maskot (Opsional) | `#F4B886` | `rgb(244, 184, 134)` | Diambil dari warna selotip kotak paket maskot. Cocok untuk ikon bintang rating atau penanda khusus. |

---

## 3. Warna Semantik (Status & Feedback)

Digunakan untuk memberikan umpan balik sistem yang jelas kepada pengguna saat bertransaksi:

* **Success (Berhasil / Terjual / Terverifikasi):** `#10B981` (Latar lembut: `#ECFDF5`)
* **Warning (Menunggu Pembayaran / Stok Terbatas):** `#F59E0B` (Latar lembut: `#FFFBEB`)
* **Error (Gagal / Dibatalkan / Hapus):** `#E11D48` (Latar lembut: `#FFF1F2`)
* **Info (Tips Kampus / Info Pengiriman):** `#5E369C` (Latar lembut: `#E1BEEF`)

---

## 4. Gradasi Khas (Brand Gradients)

Seperti yang terlihat pada *App Icon* Jualin, gradasi digunakan untuk memberikan kesan modern dan *playful*:

* **Primary Playful Gradient (App Icon & Hero Banner):**
  `linear-gradient(135deg, #EC407A 0%, #CE93D8 50%, #5E369C 100%)`
* **Soft Card Highlight Gradient:**
  `linear-gradient(180deg, #FFFFFF 0%, #E1BEEF 100%)`
* **CTA Button Hover Gradient:**
  `linear-gradient(90deg, #5E369C 0%, #EC407A 100%)`

---

## 5. Aturan Proporsi & Aksesibilitas

### Proporsi Warna (Aturan 60 - 30 - 10)
1. **60% Warna Netral (`#FFFFFF` & `#FAF7FC`):** Menjaga tampilan katalog barang mahasiswa tetap bersih sehingga foto produk yang diunggah penjual terlihat menonjol.
2. **30% Warna Primer (`#5E369C`) & Sekunder (`#CE93D8` / `#E1BEEF`):** Digunakan pada *navbar*, judul kategori, tombol utama ("Beli Sekarang", "Pasang Iklan"), dan elemen navigasi.
3. **10% Warna Aksen (`#EC407A`):** Digunakan secara strategis untuk elemen yang butuh perhatian instan seperti label harga promo, notifikasi *chat*, dan tombol favorit.

### Kontras & Keterbacaan
* **Teks Putih (`#FFFFFF`) di atas `#5E369C`:** Memiliki rasio kontras tinggi (lulus standar WCAG AA/AAA), sangat aman untuk tombol utama dan *header*.
* **Teks Putih (`#FFFFFF`) di atas `#EC407A`:** Gunakan untuk teks berukuran tebal (*Bold*) atau berukuran minimal `14px` ke atas.
* **Hindari** menempatkan teks putih langsung di atas warna `#CE93D8` atau `#E1BEEF`. Gunakan teks warna `#5E369C` atau `#1F1235` di atas kedua warna pastel tersebut.

---

## 6. Implementasi Kode (Developer Handoff)

### CSS Custom Properties (`variables.css`)

```css
:root {
  /* Core Brand Colors */
  --color-brand-purple: #5E369C;
  --color-brand-purple-legacy: #5E35B1;
  --color-brand-pink: #EC407A;
  --color-brand-orchid: #CE93D8;
  --color-brand-lilac: #E1BEEF;

  /* Neutral Colors */
  --color-bg-primary: #FFFFFF;
  --color-bg-secondary: #FAF7FC;
  --color-text-primary: #1F1235;
  --color-text-secondary: #6E5D85;
  --color-border: #EAE2F2;
  --color-accent-kraft: #F4B886;

  /* Semantic Colors */
  --color-success: #10B981;
  --color-warning: #F59E0B;
  --color-error: #E11D48;

  /* Gradients */
  --gradient-brand: linear-gradient(135deg, #EC407A 0%, #CE93D8 50%, #5E369C 100%);
  --gradient-cta: linear-gradient(90deg, #5E369C 0%, #EC407A 100%);
}
```

### Konfigurasi Tailwind CSS (`tailwind.config.js`)

```javascript
module.exports = {
  theme: {
    extend: {
      colors: {
        jualin: {
          purple: '#5E369C',
          pink: '#EC407A',
          orchid: '#CE93D8',
          lilac: '#E1BEEF',
          kraft: '#F4B886',
          canvas: '#FAF7FC',
          plum: '#1F1235',
          muted: '#6E5D85',
        },
      },
    },
  },
};
```