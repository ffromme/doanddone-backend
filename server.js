const express = require('express');
const cors = require('cors');
require('dotenv').config();

const { pool } = require('./config/db');
const authRoutes = require('./routes/authRoutes');
const taskRoutes = require('./routes/taskRoutes');

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware global
app.use(cors());
app.use(express.json());

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/tasks', taskRoutes);

// Health check
app.get('/api/health', (req, res) => {
  res.json({ 
    status: 'OK', 
    timestamp: new Date().toISOString(),
    message: 'Server berjalan dengan baik'
  });
});

// Start server
app.listen(PORT, () => {
  console.log(`\nServer running on http://localhost:${PORT}`);
  console.log(`\nAvailable Auth Endpoints:`);
  console.log(`   POST   /api/auth/register  - Daftar user baru`);
  console.log(`   POST   /api/auth/login     - Login & dapatkan token JWT`);
  console.log(`\nAvailable Task Endpoints (butuh token JWT):`);
  console.log(`   GET    /api/tasks          - Ambil semua tugas user`);
  console.log(`   POST   /api/tasks          - Buat tugas baru`);
  console.log(`   GET    /api/tasks/:id      - Ambil detail tugas`);
  console.log(`   PUT    /api/tasks/:id      - Update tugas`);
  console.log(`   DELETE /api/tasks/:id      - Hapus tugas`);
  console.log(`Header Authorization: Bearer <your_token_jwt>`);
});