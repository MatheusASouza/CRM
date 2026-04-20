const express = require('express');
const { leadsDb: db } = require('../db');
const { requireApiKey, isAuthenticated } = require('../middleware/auth');

const router = express.Router();

router.get('/leads/updates', isAuthenticated, async (req, res) => {
  try {
    const totalRes = await db.query('SELECT COUNT(*) AS count FROM leads');
    const pendingRes = await db.query("SELECT COUNT(*) AS count FROM leads WHERE status != 'Fechado'");
    const todayRes = await db.query("SELECT COUNT(*) AS count FROM leads WHERE scheduled_at::date = CURRENT_DATE");
    const leadsRes = await db.query('SELECT * FROM leads ORDER BY created_at DESC LIMIT 20');

    res.json({
      totalLeads: Number(totalRes.rows[0].count || 0),
      pendingLeads: Number(pendingRes.rows[0].count || 0),
      todayAppointments: Number(todayRes.rows[0].count || 0),
      leads: leadsRes.rows
    });
  } catch (err) {
    console.error('Erro ao validar dados no banco de leads:', err.message);
    res.status(500).json({ error: 'Erro de sincronização com o banco de leads.' });
  }
});

router.post('/leads', requireApiKey, async (req, res) => {
  const { name, phone, income, region, status, scheduled_at, source } = req.body;

  if (!name || !phone) {
    return res.status(400).json({ error: 'Nome e telefone são campos obrigatórios para o cadastro.' });
  }

  try {
    const result = await db.query(
      'INSERT INTO leads (name, phone, income, region, status, scheduled_at, source) VALUES ($1, $2, $3, $4, $5, $6, $7) RETURNING *',
      [name, phone, income || null, region || null, status || 'Novo', scheduled_at || null, source || 'n8n']
    );

    res.status(201).json({
      success: true,
      message: 'Lead sincronizado com sucesso vindo do n8n.',
      lead: result.rows[0]
    });
  } catch (err) {
    console.error('Erro ao sincronizar lead via n8n:', err.message);
    res.status(500).json({ error: 'Erro interno ao salvar o lead no banco de dados.' });
  }
});

router.get('/reports', requireApiKey, async (req, res) => {
  try {
    const totalRes = await db.query('SELECT COUNT(*) AS count FROM leads');
    const pendingRes = await db.query("SELECT COUNT(*) AS count FROM leads WHERE status != 'Fechado'");
    const recentRes = await db.query('SELECT * FROM leads ORDER BY created_at DESC LIMIT 50');

    res.json({
      generatedAt: new Date().toISOString(),
      totalLeads: Number(totalRes.rows[0].count || 0),
      pendingLeads: Number(pendingRes.rows[0].count || 0),
      recentLeads: recentRes.rows
    });
  } catch (err) {
    console.error('Erro ao gerar relatório de leads:', err.message);
    res.status(500).json({ error: 'Erro ao extrair dados do banco de leads.' });
  }
});

module.exports = router;
