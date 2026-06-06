const express    = require('express');
const mysql      = require('mysql2/promise');
const cors       = require('cors');
const bodyParser = require('body-parser');
const crypto     = require('crypto');

const app  = express();
const PORT = 3000;
app.use(cors({ origin: '*' }));
app.use(bodyParser.json());

const pool = mysql.createPool({
  host:'192.168.56.10', user:'elmaknyuso',
  password:'maknyuso_pass_2024', database:'el_maknyuso',
  waitForConnections:true, connectionLimit:10
});

// Simple hash password pakai SHA256
function hashPass(p) { return crypto.createHash('sha256').update(p).digest('hex'); }

// â”€â”€ Health â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
app.get('/api/health', (req,res) => res.json({status:'OK', time:new Date()}));

// â”€â”€ Menus â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
app.get('/api/menus', async(req,res) => {
  try {
    const {kategori}=req.query; let sql='SELECT * FROM menus WHERE tersedia=1'; const p=[];
    if(kategori){sql+=' AND kategori=?';p.push(kategori);} sql+=' ORDER BY id';
    const [rows]=await pool.execute(sql,p);
    res.json({success:true, data:rows});
  } catch(e){res.status(500).json({success:false, message:e.message});}
});

// â”€â”€ Register â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
app.post('/api/register', async(req,res) => {
  const {username, password, nama} = req.body;
  if(!username||!password||!nama)
    return res.status(400).json({success:false, message:'Semua field wajib diisi'});
  if(username.length < 3)
    return res.status(400).json({success:false, message:'Username minimal 3 karakter'});
  if(password.length < 4)
    return res.status(400).json({success:false, message:'Password minimal 4 karakter'});
  try {
    await pool.execute(
      'INSERT INTO users (username, password, nama) VALUES (?,?,?)',
      [username.toLowerCase(), hashPass(password), nama]
    );
    res.json({success:true, message:'Registrasi berhasil! Silakan login.'});
  } catch(e) {
    if(e.code==='ER_DUP_ENTRY')
      return res.status(400).json({success:false, message:'Username sudah dipakai!'});
    res.status(500).json({success:false, message:e.message});
  }
});

// â”€â”€ Login â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
app.post('/api/login', async(req,res) => {
  const {username, password} = req.body;
  if(!username||!password)
    return res.status(400).json({success:false, message:'Isi username dan password'});
  try {
    const [rows]=await pool.execute(
      'SELECT id, nama, username FROM users WHERE username=? AND password=?',
      [username.toLowerCase(), hashPass(password)]
    );
    if(!rows.length)
      return res.status(401).json({success:false, message:'Username atau password salah!'});
    res.json({success:true, user: rows[0]});
  } catch(e){res.status(500).json({success:false, message:e.message});}
});

// â”€â”€ Semua Pesanan (admin) â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
app.get('/api/pesanan', async(req,res) => {
  try {
    const [pesanan]=await pool.execute('SELECT * FROM pesanan ORDER BY created_at DESC');
    for(const p of pesanan){
      const [items]=await pool.execute(
        'SELECT dp.jumlah,dp.harga,m.nama FROM detail_pesanan dp JOIN menus m ON dp.menu_id=m.id WHERE dp.pesanan_id=?',
        [p.id]
      );
      p.items=items;
    }
    res.json({success:true, data:pesanan});
  } catch(e){res.status(500).json({success:false, message:e.message});}
});

// â”€â”€ Pesanan by User â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
app.get('/api/pesanan/user/:userId', async(req,res) => {
  try {
    const [pesanan]=await pool.execute(
      'SELECT * FROM pesanan WHERE user_id=? ORDER BY created_at DESC',
      [req.params.userId]
    );
    for(const p of pesanan){
      const [items]=await pool.execute(
        'SELECT dp.jumlah,dp.harga,m.nama FROM detail_pesanan dp JOIN menus m ON dp.menu_id=m.id WHERE dp.pesanan_id=?',
        [p.id]
      );
      p.items=items;
    }
    res.json({success:true, data:pesanan});
  } catch(e){res.status(500).json({success:false, message:e.message});}
});

// â”€â”€ Pesanan by Nama (guest) â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
app.get('/api/pesanan/nama/:nama', async(req,res) => {
  try {
    const [pesanan]=await pool.execute(
      'SELECT * FROM pesanan WHERE nama_pembeli=? AND user_id IS NULL ORDER BY created_at DESC',
      [req.params.nama]
    );
    for(const p of pesanan){
      const [items]=await pool.execute(
        'SELECT dp.jumlah,dp.harga,m.nama FROM detail_pesanan dp JOIN menus m ON dp.menu_id=m.id WHERE dp.pesanan_id=?',
        [p.id]
      );
      p.items=items;
    }
    res.json({success:true, data:pesanan});
  } catch(e){res.status(500).json({success:false, message:e.message});}
});

// â”€â”€ Detail Pesanan â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
app.get('/api/pesanan/:id', async(req,res) => {
  try {
    const [rows]=await pool.execute('SELECT * FROM pesanan WHERE id=?',[req.params.id]);
    if(!rows.length) return res.status(404).json({success:false, message:'Tidak ditemukan'});
    const [items]=await pool.execute(
      'SELECT dp.jumlah,dp.harga,m.nama FROM detail_pesanan dp JOIN menus m ON dp.menu_id=m.id WHERE dp.pesanan_id=?',
      [req.params.id]
    );
    res.json({success:true, data:{...rows[0], items}});
  } catch(e){res.status(500).json({success:false, message:e.message});}
});

// â”€â”€ Update Status (admin) â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
app.put('/api/pesanan/:id/status', async(req,res) => {
  const {status}=req.body;
  if(!['pending','dikonfirmasi','dikirim','selesai'].includes(status))
    return res.status(400).json({success:false, message:'Status tidak valid'});
  try {
    await pool.execute('UPDATE pesanan SET status=? WHERE id=?',[status,req.params.id]);
    res.json({success:true, message:'Status diupdate'});
  } catch(e){res.status(500).json({success:false, message:e.message});}
});

// â”€â”€ Buat Pesanan â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
app.post('/api/pesanan', async(req,res) => {
  const {nama_pembeli, nomor_meja, items, user_id} = req.body;
  if(!nama_pembeli||!nomor_meja||!items||!items.length)
    return res.status(400).json({success:false, message:'Data tidak lengkap'});
  const conn=await pool.getConnection();
  try {
    await conn.beginTransaction();
    const menuIds=items.map(i=>i.menu_id);
    const [menus]=await conn.query('SELECT id,harga FROM menus WHERE id IN (?)',[menuIds]);
    const menuMap={}; menus.forEach(m=>menuMap[m.id]=m.harga);
    let total=0;
    for(const item of items) total+=menuMap[item.menu_id]*item.jumlah;
    const [result]=await conn.execute(
      'INSERT INTO pesanan (user_id, nama_pembeli, alamat, total_harga) VALUES (?,?,?,?)',
      [user_id||null, nama_pembeli, 'Meja '+nomor_meja, total]
    );
    const pid=result.insertId;
    for(const item of items){
      await conn.execute(
        'INSERT INTO detail_pesanan (pesanan_id,menu_id,jumlah,harga) VALUES (?,?,?,?)',
        [pid, item.menu_id, item.jumlah, menuMap[item.menu_id]]
      );
    }
    await conn.commit();
    res.json({success:true, message:'Pesanan berhasil!', pesanan_id:pid, total_harga:total});
  } catch(e){
    await conn.rollback();
    res.status(500).json({success:false, message:e.message});
  } finally { conn.release(); }
});

app.listen(PORT,'0.0.0.0',()=>console.log('El Maknyuso API jalan di port '+PORT));
