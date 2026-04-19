const express = require('express');
const bcrypt = require('bcrypt');
const { db } = require('../db');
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

  db.get('SELECT id, name, email, password FROM users WHERE email = ?', [email], (err, user) => {
    if (err) {
      console.error(err);
      req.session.alerts = [{ type: 'danger', message: 'Erro interno.' }];
      return res.redirect('/login');
    }

    if (!user) {
      req.session.alerts = [{ type: 'danger', message: 'Credenciais inválidas.' }];
      return res.redirect('/login');
    }

    bcrypt.compare(password, user.password, (err, match) => {
      if (err) {
        console.error(err);
        req.session.alerts = [{ type: 'danger', message: 'Erro interno.' }];
        return res.redirect('/login');
      }

      if (!match) {
        req.session.alerts = [{ type: 'danger', message: 'Credenciais inválidas.' }];
        return res.redirect('/login');
      }

      req.session.user = { id: user.id, name: user.name, email: user.email };
      req.session.alerts = [{ type: 'success', message: 'Login realizado com sucesso.' }];
      return res.redirect('/leads');
    });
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

  db.get('SELECT id FROM users WHERE email = ?', [email], (err, existing) => {
    if (err) {
      console.error(err);
      req.session.alerts = [{ type: 'danger', message: 'Erro interno.' }];
      return res.redirect('/register');
    }

    if (existing) {
      req.session.alerts = [{ type: 'warning', message: 'Este e-mail já está cadastrado.' }];
      return res.redirect('/register');
    }

    bcrypt.hash(password, 10, (err, hash) => {
      if (err) {
        console.error(err);
        req.session.alerts = [{ type: 'danger', message: 'Erro interno.' }];
        return res.redirect('/register');
      }

      db.run(
        'INSERT INTO users (name, email, password) VALUES (?, ?, ?)',
        [name, email, hash],
        function(err) {
          if (err) {
            console.error(err);
            req.session.alerts = [{ type: 'danger', message: 'Erro interno.' }];
            return res.redirect('/register');
          }

          req.session.alerts = [{ type: 'success', message: 'Cadastro realizado com sucesso. Faça login para continuar.' }];
          return res.redirect('/login');
        }
      );
    });
  });
});

router.post('/logout', (req, res) => {
  req.session.destroy(() => {
    res.redirect('/login');
  });
});

module.exports = router;
