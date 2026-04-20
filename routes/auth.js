const express = require('express');
const bcrypt = require('bcrypt');
const { userDb: db } = require('../db');
const router = express.Router();

router.get('/login', (req, res) => {
  res.render('login', { title: 'Login' });
});

router.post('/login', (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) {
    req.session.alerts = [{ type: 'danger', message: 'Preencha e-mail e senha.' }];
    return res.redirect('/login');
  }

  db.query('SELECT id, name, email, password FROM users WHERE email = $1', [email])
    .then(result => {
      const user = result.rows[0];
      if (!user) {
        req.session.alerts = [{ type: 'danger', message: 'Usuário não cadastrado no sistema.' }];
        return res.redirect('/login');
      }

      bcrypt.compare(password, user.password, (err, match) => {
        if (err || !match) {
          req.session.alerts = [{ type: 'danger', message: 'Senha incorreta. Tente novamente.' }];
          return res.redirect('/login');
        }

        req.session.user = { id: user.id, name: user.name, email: user.email };
        req.session.alerts = [{ type: 'success', message: 'Bem-vindo ao CRM!' }];
        return res.redirect('/leads');
      });
    })
    .catch(err => {
      console.error(err);
      req.session.alerts = [{ type: 'danger', message: 'Erro na conexão com o banco de dados.' }];
      res.redirect('/login');
    });
});

router.get('/register', (req, res) => {
  res.render('register', { title: 'Registro' });
});

router.post('/register', (req, res) => {
  const { name, email, password, passwordConfirm } = req.body;
  if (!name || !email || !password || password !== passwordConfirm) {
    req.session.alerts = [{ type: 'danger', message: 'Verifique os dados e tente novamente.' }];
    return res.redirect('/register');
  }

  db.query('SELECT id FROM users WHERE email = $1', [email])
    .then(result => {
      if (result.rows.length > 0) {
        req.session.alerts = [{ type: 'warning', message: 'Este usuário já possui cadastro.' }];
        return res.redirect('/register');
      }

      bcrypt.hash(password, 10, (err, hash) => {
        if (err) {
          req.session.alerts = [{ type: 'danger', message: 'Erro ao processar senha.' }];
          return res.redirect('/register');
        }

        db.query('INSERT INTO users (name, email, password) VALUES ($1, $2, $3)', [name, email, hash])
          .then(() => {
            req.session.alerts = [{ type: 'success', message: 'Cadastro realizado com sucesso! Faça login.' }];
            res.redirect('/login');
          })
          .catch(err => {
            console.error(err);
            req.session.alerts = [{ type: 'danger', message: 'Erro ao salvar usuário.' }];
            res.redirect('/register');
          });
      });
    });
});

router.post('/logout', (req, res) => {
  req.session.destroy(() => {
    res.redirect('/login');
  });
});

module.exports = router;
