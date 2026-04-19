const express = require('express');
const { db } = require('../db');
const { requireApiKey, isAuthenticated } = require('../middleware/auth');

const router = express.Router();

router.get('/leads/updates', isAuthenticated, (req, res) => {
  db.get('SELECT COUNT(*) AS count FROM leads', (err, totalRow) => {
    if (err) return res.status(500).json({ error: 'Erro interno' });
    const totalLeads = Number(totalRow.count || 0);

    db.get("SELECT COUNT(*) AS count FROM leads WHERE status != 'Fechado'", (err, pendingRow) => {
      if (err) return res.status(500).json({ error: 'Erro interno' });
      const pendingLeads = Number(pendingRow.count || 0);

      db.get("SELECT COUNT(*) AS count FROM leads WHERE DATE(scheduled_at) = DATE('now')", (err, todayRow) => {
        if (err) return res.status(500).json({ error: 'Erro interno' });
        const todayAppointments = Number(todayRow.count || 0);

        db.all('SELECT * FROM leads ORDER BY created_at DESC LIMIT 20', (err, leads) => {
          if (err) return res.status(500).json({ error: 'Erro interno' });
          res.json({
            totalLeads,
            pendingLeads,
            todayAppointments,
            leads
          });
        });
      });
    });
  });
});

router.get('/reports', requireApiKey, (req, res) => {
  db.get('SELECT COUNT(*) AS count FROM leads', (err, totalRow) => {
    if (err) return res.status(500).json({ error: 'Erro interno' });
    const totalLeads = Number(totalRow.count || 0);

    db.get("SELECT COUNT(*) AS count FROM leads WHERE status != 'Fechado'", (err, pendingRow) => {
      if (err) return res.status(500).json({ error: 'Erro interno' });
      const pendingLeads = Number(pendingRow.count || 0);

      db.all('SELECT * FROM leads ORDER BY created_at DESC LIMIT 50', (err, recentLeads) => {
        if (err) return res.status(500).json({ error: 'Erro interno' });
        res.json({
          generatedAt: new Date().toISOString(),
          totalLeads,
          pendingLeads,
          recentLeads
        });
      });
    });
  });
});

module.exports = router;
