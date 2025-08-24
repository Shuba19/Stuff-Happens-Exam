// imports
import express from 'express';
import { DBManager } from './sqlManager.mjs';
import cors from 'cors';
import session from 'express-session';
import passport from 'passport';
import LocalStrategy from 'passport-local';
// init express
const app = new express();

const port = 3001;
const FrontEndPort = 5173;
const corsOptions = {
  origin: "http://localhost:" + FrontEndPort,
  credentials: true
};
app.use(cors(corsOptions));
app.use(express.json());
const dbManager = new DBManager();
passport.use(new LocalStrategy(function verify(username, psw, callback) {
  dbManager.tryLogin(username, psw)
    .then(user => {
      if (!user)
        return callback(null, false, {
          message: 'Incorrect username and/or password.'
        });
        console.log("User logged in: ", user);
      return callback(null, user);
    });
}));

app.use(session({
  secret: "sid_from_ruby_sapphire_7076",
  resave: false,
  saveUninitialized: false
}))
app.use(passport.authenticate('session'));
passport.serializeUser((user, cb) => {
  cb(null, { idUser: user.idUser, Username: user.Username ,Role : user.Role});
});
passport.deserializeUser((user, cb) => {
  return cb(null, user);
});
const isLoggedIn = (req, res, next) => {
  if (req.isAuthenticated())
    return next();

  return res.status(400).json({ message: "not authenticated" });
}

export default app;

// activate the server
app.listen(port, async () => {
  await dbManager.createTables();
  await dbManager.Populate();
  await import("./URL/UserURL.mjs");
  await import("./URL/DeckUrl.mjs");
  await import("./URL/MatchUrl.mjs");
  await import("./URL/AnonymURL.mjs");
  console.log(`Server listening at http://localhost:${port}`);
});