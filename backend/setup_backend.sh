#!/bin/bash
echo "==============================="
echo " EL MAKNYUSO - BACKEND SETUP   "
echo "==============================="

curl -fsSL https://deb.nodesource.com/setup_18.x | bash -
apt-get install -y nodejs
npm install -g pm2

cd /var/app/backend
npm install

pm2 start server.js --name "el-maknyuso-api"
pm2 startup systemd -u vagrant --hp /home/vagrant
pm2 save

echo "Backend berjalan di http://192.168.56.20:3000"
