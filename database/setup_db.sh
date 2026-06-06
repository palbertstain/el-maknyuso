#!/bin/bash
echo "=============================="
echo " EL MAKNYUSO - DATABASE SETUP "
echo "=============================="
apt-get update -y
apt-get install -y mysql-server
systemctl start mysql
systemctl enable mysql
sed -i 's/bind-address\s*=\s*127.0.0.1/bind-address = 0.0.0.0/' /etc/mysql/mysql.conf.d/mysqld.cnf
systemctl restart mysql

mysql -u root <<SQLEOF
CREATE DATABASE IF NOT EXISTS el_maknyuso;
USE el_maknyuso;

CREATE TABLE IF NOT EXISTS users (
  id         INT AUTO_INCREMENT PRIMARY KEY,
  username   VARCHAR(50) NOT NULL UNIQUE,
  password   VARCHAR(255) NOT NULL,
  nama       VARCHAR(100) NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS menus (
  id         INT AUTO_INCREMENT PRIMARY KEY,
  nama       VARCHAR(100) NOT NULL,
  deskripsi  TEXT,
  harga      INT NOT NULL,
  kategori   ENUM('tortila','promo') NOT NULL,
  tersedia   TINYINT(1) DEFAULT 1,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS pesanan (
  id            INT AUTO_INCREMENT PRIMARY KEY,
  user_id       INT DEFAULT NULL,
  nama_pembeli  VARCHAR(100) NOT NULL,
  alamat        TEXT NOT NULL,
  total_harga   INT NOT NULL,
  status        ENUM('pending','dikonfirmasi','dikirim','selesai') DEFAULT 'pending',
  created_at    TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL
);

CREATE TABLE IF NOT EXISTS detail_pesanan (
  id         INT AUTO_INCREMENT PRIMARY KEY,
  pesanan_id INT NOT NULL,
  menu_id    INT NOT NULL,
  jumlah     INT NOT NULL,
  harga      INT NOT NULL,
  FOREIGN KEY (pesanan_id) REFERENCES pesanan(id),
  FOREIGN KEY (menu_id) REFERENCES menus(id)
);

INSERT IGNORE INTO menus (nama, deskripsi, harga, kategori) VALUES
('Tortila Taco El Maknyuso','Tortila jagung crispy isi daging sapi berbumbu meksiko, salsa tomat segar, dan keju cheddar leleh',35000,'tortila'),
('Burrito Grande','Tortila besar berisi nasi merah, kacang hitam, ayam grilled pedas, guacamole, dan sour cream',45000,'tortila'),
('Quesadilla Keju Spesial','Tortila panggang double layer dengan keju mozzarella meleleh dan campuran paprika tiga warna',38000,'tortila'),
('Nachos El Maknyuso','Tortila chips renyah dengan topping beef minced, salsa jalapeno, keju cheddar, dan krim asam',42000,'tortila'),
('Enchilada Pedas Gila','Tortila gulung isi ayam suwir pedas, dibalur saus enchilada merah, dilumer keju dan dipanggang',40000,'tortila'),
('Wrap Meksiko Segar','Tortila soft berisi selada segar, ayam panggang, avocado, tomat ceri, dan saus chipotle',33000,'tortila'),
('PROMO: Paket Duo Taco','Dapatkan 2 Taco El Maknyuso + 1 minuman GRATIS! Hemat 25%',55000,'promo'),
('PROMO: Combo Fiesta','Burrito Grande + Nachos + 2 minuman pilihan. Harga spesial akhir pekan!',85000,'promo');

CREATE USER IF NOT EXISTS 'elmaknyuso'@'192.168.56.20' IDENTIFIED BY 'maknyuso_pass_2024';
GRANT ALL PRIVILEGES ON el_maknyuso.* TO 'elmaknyuso'@'192.168.56.20';
FLUSH PRIVILEGES;
SQLEOF

echo "Database El Maknyuso berhasil di-setup!"
