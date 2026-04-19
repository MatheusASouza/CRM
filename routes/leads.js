const express = require('express');
const multer = require('multer');
const csvParser = require('csv-parser');
const fs = require('fs');
const path = require('path');
const { db } = require('../db');
const { isAuthenticated } = require('../middleware/auth');

const router = express.Router();
const upload = multer({ dest: path.join(__dirname, '..', 'tmp') });

const sendN8nWebhook = async (payload) => {
  if (!process.env.N8N_WEBHOOK_URL) {
    return;
  }
  try {
    await fetch(process.env.N8N_WEBHOOK_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });
  } catch (error) {
    console.error('Erro ao enviar webhook para n8n:', error);
  }
};

const sendWahaMessage = async (lead) => {
  if (!process.env.WAHA_API_URL) {
    throw new Error('WAHA_API_URL não configurado');
  }
  const payload = {
    to: lead.phone,
    message: `Olá ${lead.name}, estamos prontos para ajudar você com sua solicitação. Entre em contato para agendar sua visita.`
  };

  const response = await fetch(process.env.WAHA_API_URL, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${process.env.WAHA_TOKEN || ''}`
    },
    body: JSON.stringify(payload)
  });

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(`Falha no WAHA: ${errorText}`);
  }
};

function getDashboardData(callback) {
  db.get('SELECT COUNT(*) AS count FROM leads', (err, totalRow) => {
    if (err) return callback(err);
    const total = Number(totalRow.count || 0);

    db.get("SELECT COUNT(*) AS count FROM leads WHERE status != 'Fechado'", (err, pendingRow) => {
      if (err) return callback(err);
      const pending = Number(pendingRow.count || 0);

      db.get("SELECT COUNT(*) AS count FROM leads WHERE DATE(scheduled_at) = DATE('now')", (err, todayRow) => {
        if (err) return callback(err);
        const today = Number(todayRow.count || 0);

        db.all('SELECT * FROM leads ORDER BY created_at DESC LIMIT 20', (err, leads) => {
          if (err) return callback(err);
          callback(null, {
            total,
            pending,
            today,
            leads
          });
        });
      });
    });
  });
}

router.get('/leads', isAuthenticated, (req, res) => {
  getDashboardData((err, dashboard) => {
    if (err) {
      console.error(err);
      req.session.alerts = [{ type: 'danger', message: 'Erro ao carregar dados.' }];
      return res.redirect('/login');
    }
    res.render('dashboard', {
      title: 'Leads',
      summary: dashboard
    });
  });
});

router.get('/leads/new', isAuthenticated, (req, res) => {
  res.render('lead_form', { title: 'Novo Lead' });
});

router.post('/leads/new', isAuthenticated, (req, res) => {
  const { name, phone, income, region, status, scheduled_at } = req.body;
  db.run(
    'INSERT INTO leads (name, phone, income, region, status, scheduled_at, source) VALUES (?, ?, ?, ?, ?, ?, ?)',
    [name, phone, income, region, status || 'Novo', scheduled_at || null, 'Manual'],
    function(err) {
      if (err) {
        console.error(err);
        req.session.alerts = [{ type: 'danger', message: 'Erro ao criar lead.' }];
        return res.redirect('/leads/new');
      }

      const lead = {
        id: this.lastID,
        name,
        phone,
        income,
        region,
        status: status || 'Novo',
        scheduled_at: scheduled_at || null,
        source: 'Manual',
        created_at: new Date().toISOString()
      };

      sendN8nWebhook({ event: 'lead_created', lead });
      req.session.alerts = [{ type: 'success', message: 'Lead criado com sucesso.' }];
      res.redirect('/leads');
    }
  );
});

router.get('/leads/import', isAuthenticated, (req, res) => {
  res.render('import_csv', { title: 'Importar Leads CSV' });
});

router.post('/leads/import', isAuthenticated, upload.single('csv_file'), (req, res) => {
  if (!req.file) {
    req.session.alerts = [{ type: 'danger', message: 'Selecione um arquivo CSV para importar.' }];
    return res.redirect('/leads/import');
  }

  const rows = [];
  const filePath = req.file.path;

  fs.createReadStream(filePath)
    .pipe(csvParser())
    .on('data', (row) => {
      rows.push(row);
    })
    .on('end', () => {
      let completed = 0;
      const total = rows.length;

      if (total === 0) {
        fs.unlinkSync(filePath);
        req.session.alerts = [{ type: 'warning', message: 'Arquivo CSV vazio.' }];
        return res.redirect('/leads/import');
      }

      rows.forEach((row) => {
        db.run(
          'INSERT INTO leads (name, phone, income, region, status, scheduled_at, source) VALUES (?, ?, ?, ?, ?, ?, ?)',
          [
            row.nome || row.name,
            row.telefone || row.phone,
            row.renda || row.income,
            row.regiao || row.region,
            row.status || 'Novo',
            row.data_agendamento || row.scheduled_at || row.data || null,
            'CSV'
          ],
          (err) => {
            if (err) console.error('Erro ao inserir linha:', err);
            completed++;
            if (completed === total) {
              fs.unlinkSync(filePath);
              req.session.alerts = [{ type: 'success', message: 'Importação concluída com sucesso.' }];
              res.redirect('/leads');
            }
          }
        );
      });
    })
    .on('error', (error) => {
      console.error(error);
      req.session.alerts = [{ type: 'danger', message: 'Erro ao processar o arquivo CSV.' }];
      res.redirect('/leads/import');
    });
});

router.post('/leads/:id/send-whatsapp', isAuthenticated, (req, res) => {
  const { id } = req.params;
  db.get('SELECT * FROM leads WHERE id = ?', [id], (err, lead) => {
    if (err) {
      console.error(err);
      req.session.alerts = [{ type: 'danger', message: 'Erro interno.' }];
      return res.redirect('/leads');
    }

    if (!lead) {
      req.session.alerts = [{ type: 'danger', message: 'Lead não encontrado.' }];
      return res.redirect('/leads');
    }

    sendWahaMessage(lead)
      .then(() => {
        req.session.alerts = [{ type: 'success', message: 'Mensagem do WhatsApp enviada.' }];
        res.redirect('/leads');
      })
      .catch((error) => {
        req.session.alerts = [{ type: 'danger', message: `Erro ao enviar WAHA: ${error.message}` }];
        res.redirect('/leads');
      });
  });
});

router.post('/leads/:id/status', isAuthenticated, (req, res) => {
  const { id } = req.params;
  const { status } = req.body;
  db.run('UPDATE leads SET status = ? WHERE id = ?', [status, id], function(err) {
    if (err) {
      console.error(err);
      req.session.alerts = [{ type: 'danger', message: 'Erro interno.' }];
      return res.redirect('/leads');
    }

    if (this.changes === 0) {
      req.session.alerts = [{ type: 'danger', message: 'Lead não encontrado.' }];
      return res.redirect('/leads');
    }

    db.get('SELECT * FROM leads WHERE id = ?', [id], (err, lead) => {
      if (err) {
        console.error(err);
        req.session.alerts = [{ type: 'success', message: 'Status atualizado com sucesso.' }];
        return res.redirect('/leads');
      }

      sendN8nWebhook({ event: 'status_changed', lead });
      req.session.alerts = [{ type: 'success', message: 'Status atualizado com sucesso.' }];
      res.redirect('/leads');
    });
  });
});

module.exports = router;
