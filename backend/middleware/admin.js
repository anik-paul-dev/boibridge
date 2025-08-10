const auth = require('./auth');

module.exports = (req, res, next) => {
  auth(req, res, () => {
    if (req.user.accountType !== 'admin') {
      return res.status(403).json({ message: 'Admin resource access denied' });
    }
    next();
  });
};