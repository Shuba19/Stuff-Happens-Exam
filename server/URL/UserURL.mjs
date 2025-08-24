import app from '../index.mjs';
import { DBManager } from '../sqlManager.mjs';
import passport from 'passport';

const isLoggedIn = (req, res, next) => {
  if (req.isAuthenticated())
    return next();
  return res.status(201).json({ message: "Not authenticated" });
}
const dbManager = new DBManager();
app.post('/users', (req, res) => {
  dbManager.registerUser(req.body.username, req.body.password)
    .then(() => res.status(201).send('User registered successfully'))
    .catch(err => {
      console.error('Error registering user:', err);
      res.status(err.status).send(err.message || 'Error registering user');
    });
});

app.post('/login', passport.authenticate('local'), (req, res) => {
  res.json(req.user);
});
app.post('/logout', (req, res) => {
  req.logout(() => {
    res.end();
  });
});
app.get('/auth', isLoggedIn, (req, res) => {
  if (!req.isAuthenticated()) {
    return res.status(401).json({ error: 'Not authenticated' });
  }
  else {
    res.json(req.user);
  }
});

app.get('/auth/admin', isLoggedIn, (req, res) => {
  if (req.user.Role === 'admin') {
    res.json(req.user);
  } else {
    res.status(403).json({ message: "Forbidden" });
  }
});