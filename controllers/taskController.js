const { query } = require('../config/db');

// GET ALL TASKS
const getAllTasks = async (req, res) => {
  try {
    const userId = req.user.id;
    
    const result = await query(
      `SELECT id, title, description, status, created_at, updated_at 
       FROM tasks 
       WHERE user_id = $1 
       ORDER BY created_at DESC`,
      [userId]
    );
    
    res.json({
      success: true,
      count: result.rows.length,
      data: result.rows
    });
    
  } catch (error) {
    console.error(error);
    res.status(500).json({ 
      success: false,
      message: 'Gagal mengambil data tugas' 
    });
  }
};

// CREATE TASK
const createTask = async (req, res) => {
  try {
    const { title, description, status } = req.body;
    const userId = req.user.id;
    
    // Validasi title
    if (!title || title.trim() === '') {
      return res.status(400).json({ 
        success: false,
        message: 'Judul tugas wajib diisi' 
      });
    }
    
    // Validasi status
    const validStatuses = ['pending', 'in_progress', 'completed'];
    const finalStatus = (status && validStatuses.includes(status)) 
      ? status 
      : 'pending';
    
    const result = await query(
      `INSERT INTO tasks (title, description, status, user_id) 
       VALUES ($1, $2, $3, $4) 
       RETURNING id, title, description, status, created_at, updated_at`,
      [title.trim(), description || null, finalStatus, userId]
    );
    
    res.status(201).json({
      success: true,
      message: 'Tugas berhasil dibuat',
      data: result.rows[0]
    });
    
  } catch (error) {
    console.error(error);
    res.status(500).json({ 
      success: false,
      message: 'Gagal membuat tugas' 
    });
  }
};

// UPDATE TASK
const updateTask = async (req, res) => {
  try {
    const taskId = parseInt(req.params.id);
    const userId = req.user.id;
    const { title, description, status } = req.body;
    
    // Validasi ID
    if (isNaN(taskId)) {
      return res.status(400).json({ 
        success: false,
        message: 'ID tugas tidak valid' 
      });
    }
    
    // Cek apakah task ada dan milik user yang login
    const checkResult = await query(
      'SELECT id FROM tasks WHERE id = $1 AND user_id = $2',
      [taskId, userId]
    );
    
    if (checkResult.rows.length === 0) {
      return res.status(404).json({ 
        success: false,
        message: 'Tugas tidak ditemukan atau akses ditolak' 
      });
    }
    
    // Query update dinamis
    const updates = [];
    const values = [];
    let paramCount = 1;
    
    if (title !== undefined) {
      updates.push(`title = $${paramCount++}`);
      values.push(title.trim());
    }
    
    if (description !== undefined) {
      updates.push(`description = $${paramCount++}`);
      values.push(description || null);
    }
    
    if (status !== undefined) {
      const validStatuses = ['pending', 'in_progress', 'completed'];
      if (!validStatuses.includes(status)) {
        return res.status(400).json({ 
          success: false,
          message: 'Status tidak valid. Gunakan: pending, in_progress, completed' 
        });
      }
      updates.push(`status = $${paramCount++}`);
      values.push(status);
    }
    
    // Jika tidak ada field yang diupdate
    if (updates.length === 0) {
      return res.status(400).json({ 
        success: false,
        message: 'Tidak ada data yang diupdate' 
      });
    }
    
    // Always update updated_at timestamp
    updates.push(`updated_at = CURRENT_TIMESTAMP`);
    
    values.push(taskId, userId);
    
    const queryText = `
      UPDATE tasks 
      SET ${updates.join(', ')}
      WHERE id = $${paramCount++} AND user_id = $${paramCount}
      RETURNING id, title, description, status, created_at, updated_at
    `;
    
    const result = await query(queryText, values);
    
    res.json({
      success: true,
      message: 'Tugas berhasil diupdate',
      data: result.rows[0]
    });
    
  } catch (error) {
    console.error(error);
    res.status(500).json({ 
      success: false,
      message: 'Gagal mengupdate tugas' 
    });
  }
};

// DELETE TASK
const deleteTask = async (req, res) => {
  try {
    const taskId = parseInt(req.params.id);
    const userId = req.user.id;
    
    if (isNaN(taskId)) {
      return res.status(400).json({ 
        success: false,
        message: 'ID tugas tidak valid' 
      });
    }
    
    const result = await query(
      'DELETE FROM tasks WHERE id = $1 AND user_id = $2 RETURNING id',
      [taskId, userId]
    );
    
    if (result.rows.length === 0) {
      return res.status(404).json({ 
        success: false,
        message: 'Tugas tidak ditemukan atau akses ditolak' 
      });
    }
    
    res.json({
      success: true,
      message: 'Tugas berhasil dihapus',
      deletedId: taskId
    });
    
  } catch (error) {
    console.error(error);
    res.status(500).json({ 
      success: false,
      message: 'Gagal menghapus tugas' 
    });
  }
};

module.exports = {
  getAllTasks,
  createTask,
  updateTask,
  deleteTask
};