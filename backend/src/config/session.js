const session = require('express-session');
const MySQLStore = require('express-mysql-session')(session);

const dbUrl = new URL(process.env.DATABASE_URL);

const sessionStoreOptions = {
  host: dbUrl.hostname,
  port: Number(dbUrl.port) || 3306,
  user: decodeURIComponent(dbUrl.username),
  password: decodeURIComponent(dbUrl.password),
  database: dbUrl.pathname.replace('/', ''),
  clearExpired: true,
  checkExpirationInterval: 900000, // 15 menit
  expiration: Number(process.env.SESSION_MAX_AGE) || 86400000, // 24 jam
};

const sessionStore = new MySQLStore(sessionStoreOptions);

const sessionConfig = session({
  key: 'simestra.sid',
  secret: process.env.SESSION_SECRET || 'simestra_default_secret',
  store: sessionStore,
  resave: false,
  saveUninitialized: false,
  cookie: {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: process.env.NODE_ENV === 'production' ? 'none' : 'lax',
    maxAge: Number(process.env.SESSION_MAX_AGE) || 86400000,
  },
});

module.exports = sessionConfig;