const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { query } = require('../config/db');

// Fungsi REGISTER
const register = async (req, res) => {
  try {
    const { username, email, password } = req.body;

    // Validasi input
    if (!username || !email || !password) {
      return res.status(400).json({ 
        message: 'Username, email, dan password wajib diisi' 
      });
    }

    // 1. Enkripsi/hash password menggunakan bcryptjs
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    // 2. Simpan data user baru ke tabel users
    const result = await query(
      `INSERT INTO users (username, email, password) 
       VALUES ($1, $2, $3) 
       RETURNING id, username, email, created_at`,
      [username, email, hashedPassword]
    );

    // 3. Kirim response sukses (tanpa password)
    res.status(201).json({
      success: true,
      message: 'User berhasil didaftarkan',
      data: result.rows[0]
    });

  } catch (error) {
    // Cek jika username atau email sudah terdaftar
    if (error.code === '23505') {
      return res.status(409).json({ 
        success: false,
        message: 'Username atau email sudah terdaftar' 
      });
    }
    
    console.error(error);
    res.status(500).json({ 
      success: false,
      message: 'Terjadi kesalahan pada server' 
    });
  }
};

// Fungsi LOGIN
const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    // Validasi input
    if (!email || !password) {
      return res.status(400).json({ 
        message: 'Email dan password wajib diisi' 
      });
    }

    // 1. Cari user di database berdasarkan EMAIL
    const result = await query(
      'SELECT * FROM users WHERE email = $1',
      [email]
    );

    // Jika user tidak ditemukan
    if (result.rows.length === 0) {
      return res.status(401).json({ 
        success: false,
        message: 'Email atau password salah' 
      });
    }

    const user = result.rows[0];

    // 2. Bandingkan password yang diinput dengan password terenkripsi di DB
    const isPasswordValid = await bcrypt.compare(password, user.password);

    if (!isPasswordValid) {
      return res.status(401).json({ 
        success: false,
        message: 'Email atau password salah' 
      });
    }

    // 3. Buatkan JWT Token yang membawa data id dan email user
    const token = jwt.sign(
      { 
        id: user.id, 
        email: user.email,
        username: user.username 
      },
      process.env.JWT_SECRET,
      { expiresIn: '7d' }
    );

    // Kirim token ke client
    res.json({
      success: true,
      message: 'Login berhasil',
      token: token,
      user: {
        id: user.id,
        username: user.username,
        email: user.email
      }
    });

  } catch (error) {
    console.error(error);
    res.status(500).json({ 
      success: false,
      message: 'Terjadi kesalahan pada server' 
    });
  }
};

module.exports = {
  register,
  login
};