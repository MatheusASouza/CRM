function isAuthenticated(req, res, next) {
  if (req.session && req.session.user) {
    return next();
  }
  req.session.alerts = [{ type: 'warning', message: 'Por favor, faça login para continuar.' }];
  return res.redirect('/login');
}

function requireApiKey(req, res, next) {
  const token = req.query.api_key || req.headers['x-api-key'];
  if (token === process.env.API_KEY_CRM) {
    return next();
  }
  return res.status(401).json({ error: 'Token de API inválido.' });
}

module.exports = {
  isAuthenticated,
  requireApiKey
};
