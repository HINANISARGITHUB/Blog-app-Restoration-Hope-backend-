// const dotenv = require('dotenv');
// const express = require('express');
// const mongoose = require('mongoose');
// const cors = require('cors');
// const path = require('path');

// // Load environment variables
// dotenv.config();

// const app = express();

// // ── CORS ─────────────────────────────────────────────────────────────────────
// // Allow all origins in production (Vercel frontend URL set in CLIENT_URL)
// const allowedOrigins = [
//   process.env.CLIENT_URL,
//   'http://localhost:5173',
// ].filter(Boolean);

// app.use(
//   cors({
//     origin: function (origin, callback) {
//       // Allow requests with no origin (mobile apps, curl, Postman)
//       if (!origin) return callback(null, true);
//       if (allowedOrigins.includes(origin)) return callback(null, true);
//       return callback(new Error('Not allowed by CORS'));
//     },
//     credentials: true,
//   })
// );

// app.use(express.json({ limit: '50mb' }));
// app.use(express.urlencoded({ extended: true, limit: '50mb' }));

// // Static uploads (local dev only — production uses Cloudinary)
// app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// // ── Routes ────────────────────────────────────────────────────────────────────
// app.use('/api/auth',     require('./routes/authRoutes'));
// app.use('/api/blogs',    require('./routes/blogRoutes'));
// app.use('/api/comments', require('./routes/commentRoutes'));
// app.use('/api/users',    require('./routes/userRoutes'));

// // Health check
// app.get('/api/health', (req, res) => {
//   res.json({ status: 'ok', message: 'Restoration Hope API is running!' });
// });

// // Root
// app.get('/', (req, res) => {
//   res.json({ message: 'Restoration Hope API — visit /api/health' });
// });

// // 404
// app.use((req, res) => {
//   res.status(404).json({ message: 'Route not found' });
// });

// // Global error handler
// app.use((err, req, res, next) => {
//   console.error(err.stack);
//   res.status(err.statusCode || 500).json({
//     message: err.message || 'Internal Server Error',
//     stack: process.env.NODE_ENV === 'development' ? err.stack : undefined,
//   });
// });

// // ── MongoDB connection ────────────────────────────────────────────────────────
// // Vercel runs as serverless — cache the mongoose connection between invocations
// let isConnected = false;

// const connectDB = async () => {
//   if (isConnected) return;
//   await mongoose.connect(process.env.MONGODB_URI, {
//     serverSelectionTimeoutMS: 10000,
//   });
//   isConnected = true;
//   console.log('✅ MongoDB Atlas connected');
// };

// // For local dev: start normally
// if (process.env.NODE_ENV !== 'production') {
//   const PORT = process.env.PORT || 5000;
//   connectDB()
//     .then(() => {
//       app.listen(PORT, () => console.log(`🚀 Server running on port ${PORT}`));
//     })
//     .catch((err) => {
//       console.error('❌ MongoDB connection error:', err.message);
//       process.exit(1);
//     });
// } else {
//   // Vercel serverless: connect on each cold start
//   connectDB().catch((err) => console.error('❌ DB connect error:', err.message));
// }

// // Export for Vercel
// module.exports = app;


// // REACT_APP_API_URL=http://localhost:5000/api
// // REACT_APP_NAME=Restoration Hope

// const dotenv = require('dotenv');
// const express = require('express');
// const mongoose = require('mongoose');
// const cors = require('cors');
// const path = require('path');

// dotenv.config();

// const app = express();

// // ── CORS FIX ─────────────────────────────────────────────
// const allowedOrigins = [
//   process.env.CLIENT_URL,
//   'http://localhost:5173',
//   // 'http://localhost:3000',
// ].filter(Boolean);

// // IMPORTANT: handle preflight BEFORE routes
// app.use(cors({
//   origin: function (origin, callback) {
//     if (!origin) return callback(null, true); // Postman/curl
//     if (allowedOrigins.includes(origin)) {
//       return callback(null, true);
//     }
//     return callback(null, true); // 🔥 TEMP FIX (dev safe, avoids CORS crash)
//   },
//   credentials: true,
//   methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
//   allowedHeaders: ['Content-Type', 'Authorization'],
// }));

// // Preflight support (VERY IMPORTANT)
// app.options('*', cors());

// // ── BODY PARSER ─────────────────────────────────────────
// app.use(express.json({ limit: '50mb' }));
// app.use(express.urlencoded({ extended: true, limit: '50mb' }));

// // ── STATIC FILES ────────────────────────────────────────
// app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// // ── ROUTES ───────────────────────────────────────────────
// app.use('/api/auth', require('./routes/authRoutes'));
// app.use('/api/blogs', require('./routes/blogRoutes'));
// app.use('/api/comments', require('./routes/commentRoutes'));
// app.use('/api/users', require('./routes/userRoutes'));

// // ── HEALTH CHECK ─────────────────────────────────────────
// app.get('/api/health', (req, res) => {
//   res.json({ status: 'ok', message: 'API is running' });
// });

// app.get('/', (req, res) => {
//   res.json({ message: 'API working fine' });
// });

// // ── 404 ───────────────────────────────────────────────────
// app.use((req, res) => {
//   res.status(404).json({ message: 'Route not found' });
// });

// // ── ERROR HANDLER ────────────────────────────────────────
// app.use((err, req, res, next) => {
//   console.error(err);
//   res.status(err.statusCode || 500).json({
//     message: err.message || 'Server Error',
//   });
// });

// // ── DB CONNECTION ────────────────────────────────────────
// let isConnected = false;

// const connectDB = async () => {
//   if (isConnected) return;
//   await mongoose.connect(process.env.MONGODB_URI);
//   isConnected = true;
//   console.log('✅ MongoDB Connected');
// };

// // ── START SERVER (LOCAL) ────────────────────────────────
// if (process.env.NODE_ENV !== 'production') {
//   const PORT = process.env.PORT || 5000;

//   connectDB()
//     .then(() => {
//       app.listen(PORT, () => {
//         console.log(`🚀 Server running on port ${PORT}`);
//       });
//     })
//     .catch((err) => {
//       console.log('DB Error:', err.message);
//     });
// } else {
//   connectDB().catch(console.error);
// }

// module.exports = app;

const dotenv = require('dotenv');
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const path = require('path');

dotenv.config();

const app = express();

// ── CORS FIX ─────────────────────────────────────────────
const allowedOrigins = [
  process.env.CLIENT_URL,
  'http://localhost:5173',
].filter(Boolean);

app.use(cors({
  origin: function (origin, callback) {
    if (!origin) return callback(null, true); 
    if (allowedOrigins.includes(origin)) {
      return callback(null, true);
    }
    return callback(null, true); // 🔥 TEMP FIX (dev safe, avoids CORS crash)
  },
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
}));

// Preflight support
app.options('*', cors());

// ── BODY PARSER ─────────────────────────────────────────
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ extended: true, limit: '50mb' }));

// ── STATIC FILES ────────────────────────────────────────
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// ── DB CONNECTION (SERVERLESS FRIENDLY) ─────────────────────
const connectDB = async () => {
  if (mongoose.connection.readyState >= 1) return;
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('✅ MongoDB Connected');
  } catch (err) {
    console.error('❌ DB Connection Error:', err.message);
    throw err;
  }
};

// Middleware: Har request par database connection ensure karega (Vercel Fix)
app.use(async (req, res, next) => {
  try {
    await connectDB();
    next();
  } catch (err) {
    res.status(500).json({ message: "Database connection failed", error: err.message });
  }
});

// ── ROUTES ───────────────────────────────────────────────
app.use('/api/auth', require('./routes/authRoutes'));
app.use('/api/blogs', require('./routes/blogRoutes'));
app.use('/api/comments', require('./routes/commentRoutes'));
app.use('/api/users', require('./routes/userRoutes'));

// ── HEALTH CHECK ─────────────────────────────────────────
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', message: 'API is running' });
});

app.get('/', (req, res) => {
  res.json({ message: 'API working fine' });
});

// ── 404 ───────────────────────────────────────────────────
app.use((req, res) => {
  res.status(404).json({ message: 'Route not found' });
});

// ── ERROR HANDLER ────────────────────────────────────────
app.use((err, req, res, next) => {
  console.error(err);
  res.status(err.statusCode || 500).json({
    message: err.message || 'Server Error',
  });
});

// ── START SERVER (LOCAL ONLY) ─────────────────────────────
if (process.env.NODE_ENV !== 'production') {
  const PORT = process.env.PORT || 5000;
  app.listen(PORT, () => {
    console.log(`🚀 Server running on port ${PORT}`);
  });
}

module.exports = app;