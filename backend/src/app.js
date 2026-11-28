const express = require('express');
const cors = require('cors');
const path = require('path');

const corsOptions = require('./config/cors');
const sessionConfig = require('./config/session');
const apiRoutes = require('./routes');
const { notFoundHandler, globalErrorHandler } = require('./middlewares/error.middleware');

const app = express();

// Middleware global
app.use(cors(corsOptions));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(sessionConfig);

// Ekspos folder file dokumentasi secara statis
app.use('/uploads', express.static(path.join(__dirname, '../uploads')));

// Prefix utama REST API (tanpa /v1)
app.use('/api', apiRoutes);

// Penanganan 404 & Error global
app.use(notFoundHandler);
app.use(globalErrorHandler);

module.exports = app;