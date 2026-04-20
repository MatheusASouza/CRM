const path = require('path');
const express = require('express');
const session = require('express-session');
const PgSession = require('connect-pg-simple')(session);
const cookieParser = require('cookie-parser');
const { userDb, ensureSchema, testConnections } = require('./db');
const authRoutes = require('./routes/auth');
const leadsRoutes = require('./routes/leads');
const apiRoutes = require('./routes/api');
const { isAuthenticated } = require('./middleware/auth');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 3000;
const SESSION_SECRET = process.env.SESSION_SECRET || 'supersecret123';

app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));
app.use(express.urlencoded({ extended: true }));
app.use(express.json());
app.use(cookieParser());
app.use(express.static(path.join(__dirname, 'public')));

app.use(
  session({
    store: new PgSession({
      pool: userDb,
      tableName: 'session'
    }),
    secret: SESSION_SECRET,
    resave: false,
    saveUninitialized: false,
    cookie: { maxAge: 24 * 60 * 60 * 1000 }
  })
);

app.use((req, res, next) => {
  res.locals.currentUser = req.session.user || null;
  res.locals.alerts = req.session.alerts || [];
  delete req.session.alerts;
  next();
});

app.get('/', (req, res) => {
  if (req.session.user) {
    return res.redirect('/dashboard');
  }
  return res.redirect('/login');
});

app.get('/dashboard', isAuthenticated, (req, res) => {
  res.redirect('/leads');
});

app.use('/', authRoutes);
app.use('/', leadsRoutes);
app.use('/api', apiRoutes);

app.use((req, res) => {
  res.status(404).render('404', { title: 'Página não encontrada' });
});

testConnections()
  .then(() => ensureSchema())
  .then(() => {
    app.listen(PORT, () => {
      console.log(`CRM iniciado em http://localhost:${PORT}`);
    });
  })
  .catch((error) => {
    console.error('Erro ao iniciar o banco de dados:', error);
    process.exit(1);
  });

module.exports = app;
