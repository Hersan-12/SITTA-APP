# Sistem Pemesanan Bahan Ajar SITTA

Aplikasi berbasis **Vue.js** untuk mengelola proses pemesanan bahan ajar pada Sistem Informasi Terpadu Tata Administrasi (SITTA). Aplikasi ini dibuat dengan menerapkan konsep Vue.js seperti Component, Event, Filter, Directive, Form Validation, CRUD, dan Single Page Application (SPA).

---

##  Deskripsi

Aplikasi ini membantu proses pengelolaan bahan ajar mulai dari pengecekan stok, pembuatan Delivery Order (DO), hingga monitoring status pengiriman. Seluruh proses dilakukan melalui antarmuka berbasis Vue.js yang interaktif dan mudah digunakan.

---

## ✨ Fitur Utama

### 🔐 Login
- Login pengguna
- Validasi username dan password
- Logout

### 📦 Manajemen Stok
- Menampilkan daftar stok bahan ajar
- Menambah data stok
- Mengubah data stok
- Menghapus data stok
- Filter berdasarkan UPBJJ
- Filter berdasarkan kategori
- Sorting harga
- Sorting jumlah stok
- Tooltip informasi stok
- Status stok otomatis

### 🚚 Tracking Delivery Order
- Pencarian Delivery Order
- Timeline status pengiriman
- Menambahkan status pengiriman terbaru

### 📝 Delivery Order
- Membuat Delivery Order baru
- Validasi form
- Perhitungan total otomatis
- Pemilihan ekspedisi
- Pemilihan paket

### 🌙 Tampilan
- Dark Mode
- Light Mode
- Responsive Layout

---

## 🛠️ Teknologi

- HTML5
- CSS3
- JavaScript (ES6)
- Vue.js
- Component Based Architecture

---

## 📂 Struktur Project

```
project/
│
├── index.html
│
├── assets/
│   └── css/
│       └── style.css
│
├── js/
│   ├── app.js
│   ├── services/
│   │      api.js
│   │
│   ├── components/
│   │      login-form.js
│   │      stock-table.js
│   │      order-form.js
│   │      do-tracking.js
│   │      status-badge.js
│   │      app-modal.js
│   │
│   └── libs/
│          vue.js
│
└── README.md
```

---

## 🚀 Cara Menjalankan

1. Clone repository

```bash
git clone https://github.com/username/sistem-pemesanan-bahan-ajar-sitta-vuejs.git
```

2. Masuk ke folder project

```bash
cd sistem-pemesanan-bahan-ajar-sitta-vuejs
```

3. Jalankan menggunakan Live Server pada Visual Studio Code.

Atau cukup buka file:

```
index.html
```

menggunakan browser.

---

## 🎯 Tujuan Project

Project ini dikembangkan untuk memenuhi Tugas Praktik Mata Kuliah **STSI4209** dengan mengimplementasikan konsep-konsep Vue.js, antara lain:

- Component
- Props
- Custom Event
- Computed Property
- Filter
- Form Validation
- CRUD
- Conditional Rendering
- Event Handling
- Single Page Application (SPA)
