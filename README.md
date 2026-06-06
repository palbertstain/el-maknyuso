# 🌮 El Maknyuso - Sistem Pemesanan Tortila Meksiko

> Tugas Besar Mata Kuliah Komputasi Awan  
> Universitas Telkom | Dosen: Dr. Budhi Irawan, S.Si., M.T

---

## 📋 Deskripsi Aplikasi

**El Maknyuso** adalah sistem informasi pemesanan makanan berbasis web dengan tema restoran tortila Meksiko. Pelanggan dapat memesan makanan langsung dari meja menggunakan website, dan pesanan akan langsung masuk ke dapur secara real-time.

### Fitur Utama
- 👤 **Multi Role**: Guest, Pembeli (dengan akun), dan Admin/Dapur
- 🛒 **Pemesanan per Meja**: Pelanggan pilih nomor meja saat checkout
- 📋 **Dashboard Admin**: Monitor pesanan masuk per meja secara real-time
- 🔄 **Update Status**: Admin bisa update status pesanan (pending → dikonfirmasi → dikirim → selesai)
- 📱 **Histori Pesanan**: Pembeli bisa lihat riwayat pesanan via akun

---

## 🏗️ Arsitektur Sistem (3 Virtual Machine)

```
[Browser / Client]
        ↓
┌───────────────────┐
│   VM Frontend     │  IP: 192.168.56.30
│   Nginx + HTML    │  Port: 80 (forward ke localhost:8080)
└────────┬──────────┘
         │ proxy /api/
┌────────▼──────────┐
│   VM Backend      │  IP: 192.168.56.20
│   Node.js + Express│  Port: 3000
└────────┬──────────┘
         │ MySQL connection
┌────────▼──────────┐
│   VM Database     │  IP: 192.168.56.10
│   MySQL 8.0       │  Port: 3306
└───────────────────┘
```

| VM | Fungsi | IP | Teknologi |
|---|---|---|---|
| VM Database | Menyimpan data menu, pesanan, dan user | 192.168.56.10 | MySQL 8.0 |
| VM Backend | REST API, logika bisnis, autentikasi | 192.168.56.20 | Node.js 18, Express |
| VM Frontend | Tampilan website, reverse proxy | 192.168.56.30 | Nginx, HTML/CSS/JS |

---

## 🛠️ Tools & Teknologi

| Komponen | Teknologi |
|---|---|
| Virtualisasi | VirtualBox + Vagrant |
| OS VM | Ubuntu 20.04 LTS |
| Database | MySQL 8.0 |
| Backend | Node.js 18, Express.js, mysql2, PM2 |
| Frontend | HTML5, CSS3, Vanilla JavaScript, Nginx |
| Jaringan VM | Host-Only Network (192.168.56.0/24) |

---

## 📁 Struktur Folder

```
el-maknyuso/
├── vagrant/
│   └── Vagrantfile          # Konfigurasi 3 VM
├── database/
│   └── setup_db.sh          # Script setup MySQL + tabel + seed data
├── backend/
│   ├── server.js            # REST API Express.js
│   ├── package.json         # Dependencies Node.js
│   └── setup_backend.sh     # Script instalasi backend
└── frontend/
    ├── index.html           # Aplikasi web (single file, semua role)
    └── setup_frontend.sh    # Script instalasi Nginx
```

---

## 🗄️ Skema Database

```sql
-- Tabel Menu
CREATE TABLE menus (
  id INT AUTO_INCREMENT PRIMARY KEY,
  nama VARCHAR(100) NOT NULL,
  deskripsi TEXT,
  harga INT NOT NULL,
  kategori ENUM('tortila','promo') NOT NULL,
  tersedia TINYINT(1) DEFAULT 1
);

-- Tabel User (Pembeli)
CREATE TABLE users (
  id INT AUTO_INCREMENT PRIMARY KEY,
  username VARCHAR(50) NOT NULL UNIQUE,
  password VARCHAR(255) NOT NULL,
  nama VARCHAR(100) NOT NULL
);

-- Tabel Pesanan
CREATE TABLE pesanan (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT DEFAULT NULL,
  nama_pembeli VARCHAR(100) NOT NULL,
  alamat TEXT NOT NULL,
  total_harga INT NOT NULL,
  status ENUM('pending','dikonfirmasi','dikirim','selesai') DEFAULT 'pending'
);

-- Tabel Detail Pesanan
CREATE TABLE detail_pesanan (
  id INT AUTO_INCREMENT PRIMARY KEY,
  pesanan_id INT NOT NULL,
  menu_id INT NOT NULL,
  jumlah INT NOT NULL,
  harga INT NOT NULL
);
```

---

## 🚀 Cara Instalasi & Menjalankan Aplikasi

### Prasyarat
- [VirtualBox](https://www.virtualbox.org/) (versi 6.x atau 7.x)
- [Vagrant](https://www.vagrantup.com/) (versi 2.x)

### Langkah Instalasi

**1. Clone repository**
```bash
git clone https://github.com/USERNAME/el-maknyuso.git
cd el-maknyuso
```

**2. Jalankan VM secara berurutan**
```bash
cd vagrant

# Nyalakan VM Database dulu
vagrant up db

# Setelah selesai, nyalakan VM Backend
vagrant up backend

# Terakhir VM Frontend
vagrant up frontend
```

**3. Buka aplikasi**
```
http://localhost:8080
```

### Akses Aplikasi
| Role | Cara Masuk | Keterangan |
|---|---|---|
| Guest | Klik Guest → isi nama | Bisa pesan & cek status |
| Pembeli | Klik Pembeli → Register/Login | Histori pesanan tersimpan |
| Admin/Dapur | Klik Admin → password: `dapur123` | Dashboard kelola pesanan |

---

## 🌐 REST API Endpoints

| Method | Endpoint | Deskripsi |
|---|---|---|
| GET | /api/health | Cek status server |
| GET | /api/menus | Ambil semua menu |
| POST | /api/register | Registrasi user baru |
| POST | /api/login | Login user |
| GET | /api/pesanan | Ambil semua pesanan (admin) |
| POST | /api/pesanan | Buat pesanan baru |
| GET | /api/pesanan/:id | Detail pesanan |
| PUT | /api/pesanan/:id/status | Update status pesanan |
| GET | /api/pesanan/user/:userId | Pesanan by user |
| GET | /api/pesanan/nama/:nama | Pesanan by nama (guest) |

---

## 👥 Anggota Kelompok

| Nama | NIM | Kontribusi |
|---|---|---|
| [Nama 1] | [NIM 1] | Database & Backend |
| [Nama 2] | [NIM 2] | Frontend & UI/UX |
| [Nama 3] | [NIM 3] | Konfigurasi VM & Integrasi |

---

## 🎥 Demo & Presentasi

- 📺 **Video YouTube**: [Link YouTube]
- 💻 **Aplikasi**: `http://localhost:8080` (jalankan VM terlebih dahulu)

---

*Tugas Besar Komputasi Awan — Universitas Telkom 2026*
