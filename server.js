import express from 'express';
import cors from 'cors';
import multer from 'multer';
import path from 'path';
import fs from 'fs';
import sqlite3 from 'sqlite3';
import { v4 as uuidv4 } from 'uuid';

const app = express();
const PORT = process.env.PORT || 3001;

// Middleware
app.use(cors());
app.use(express.json());
app.use('/uploads', express.static('uploads'));
app.use(express.static('dist'));

// Ensure uploads directory exists
if (!fs.existsSync('uploads')) {
  fs.mkdirSync('uploads');
}

// Configure multer for file uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, 'uploads/');
  },
  filename: (req, file, cb) => {
    const uniqueName = uuidv4() + path.extname(file.originalname);
    cb(null, uniqueName);
  }
});

const upload = multer({ storage });

// Initialize database
const db = new sqlite3.Database('mokila.db');

// Create tables
db.serialize(() => {
  db.run(`
    CREATE TABLE IF NOT EXISTS posts (
      id TEXT PRIMARY KEY,
      title TEXT NOT NULL,
      content TEXT NOT NULL,
      type TEXT NOT NULL,
      date TEXT NOT NULL,
      imageUrl TEXT,
      author TEXT NOT NULL
    )
  `);

  db.run(`
    CREATE TABLE IF NOT EXISTS sarpanchs (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      term TEXT NOT NULL,
      photo TEXT NOT NULL,
      description TEXT NOT NULL,
      achievements TEXT NOT NULL,
      isCurrent INTEGER DEFAULT 0,
      wardMembers TEXT
    )
  `);

  db.run(`
    CREATE TABLE IF NOT EXISTS dailyPosts (
      id TEXT PRIMARY KEY,
      content TEXT NOT NULL,
      imageUrl TEXT,
      timestamp TEXT NOT NULL,
      likes INTEGER DEFAULT 0
    )
  `);

  db.run(`
    CREATE TABLE IF NOT EXISTS gallery (
      id TEXT PRIMARY KEY,
      url TEXT NOT NULL,
      type TEXT NOT NULL,
      caption TEXT NOT NULL
    )
  `);

  db.run(`
    CREATE TABLE IF NOT EXISTS forum (
      id TEXT PRIMARY KEY,
      user TEXT NOT NULL,
      message TEXT NOT NULL,
      timestamp TEXT NOT NULL,
      likes INTEGER DEFAULT 0,
      category TEXT NOT NULL
    )
  `);

  db.run(`
    CREATE TABLE IF NOT EXISTS userRequests (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      email TEXT NOT NULL,
      reason TEXT NOT NULL,
      timestamp TEXT NOT NULL,
      status TEXT DEFAULT 'pending'
    )
  `);

  db.run(`
    CREATE TABLE IF NOT EXISTS approvedUsers (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      assignedId TEXT NOT NULL
    )
  `);

  db.run(`
    CREATE TABLE IF NOT EXISTS wardMembers (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      photo TEXT NOT NULL,
      wardNumber TEXT NOT NULL,
      period TEXT NOT NULL
    )
  `);

  db.run(`
    CREATE TABLE IF NOT EXISTS videos (
      id TEXT PRIMARY KEY,
      url TEXT NOT NULL,
      title TEXT NOT NULL,
      description TEXT NOT NULL,
      uploadedAt TEXT NOT NULL
    )
  `);

  db.run(`
    CREATE TABLE IF NOT EXISTS villageStats (
      id INTEGER PRIMARY KEY DEFAULT 1,
      population TEXT NOT NULL,
      households TEXT NOT NULL,
      literacy TEXT NOT NULL,
      area TEXT NOT NULL
    )
  `);

  db.run(`
    CREATE TABLE IF NOT EXISTS heroContent (
      id INTEGER PRIMARY KEY DEFAULT 1,
      headline TEXT NOT NULL,
      subheadline TEXT NOT NULL,
      welcomeText TEXT NOT NULL
    )
  `);

  db.run(`
    CREATE TABLE IF NOT EXISTS siteConfig (
      id INTEGER PRIMARY KEY DEFAULT 1,
      announcementHeader TEXT NOT NULL,
      statsHeader TEXT NOT NULL,
      galleryHeader TEXT NOT NULL,
      villageMomentsHeader TEXT NOT NULL,
      forumHeader TEXT NOT NULL,
      historyHeader TEXT NOT NULL,
      dailyFeedHeader TEXT NOT NULL,
      footerText TEXT NOT NULL
    )
  `);
});

// API Routes

// Posts
app.get('/api/posts', (req, res) => {
  db.all('SELECT * FROM posts ORDER BY date DESC', (err, rows) => {
    if (err) {
      res.status(500).json({ error: err.message });
    } else {
      res.json(rows);
    }
  });
});

app.get('/api/posts/:id', (req, res) => {
  db.get('SELECT * FROM posts WHERE id = ?', [req.params.id], (err, row) => {
    if (err) {
      res.status(500).json({ error: err.message });
    } else if (row) {
      res.json(row);
    } else {
      res.status(404).json({ error: 'Post not found' });
    }
  });
});

app.post('/api/posts', (req, res) => {
  const { id, title, content, type, date, imageUrl, author } = req.body;
  db.run('INSERT INTO posts (id, title, content, type, date, imageUrl, author) VALUES (?, ?, ?, ?, ?, ?, ?)',
    [id, title, content, type, date, imageUrl, author], function(err) {
    if (err) {
      res.status(500).json({ error: err.message });
    } else {
      res.status(201).json({ id });
    }
  });
});

app.put('/api/posts/:id', (req, res) => {
  const { title, content, type, date, imageUrl, author } = req.body;
  db.run('UPDATE posts SET title = ?, content = ?, type = ?, date = ?, imageUrl = ?, author = ? WHERE id = ?',
    [title, content, type, date, imageUrl, author, req.params.id], function(err) {
    if (err) {
      res.status(500).json({ error: err.message });
    } else {
      res.json({ success: true });
    }
  });
});

app.delete('/api/posts/:id', (req, res) => {
  db.run('DELETE FROM posts WHERE id = ?', [req.params.id], function(err) {
    if (err) {
      res.status(500).json({ error: err.message });
    } else {
      res.json({ success: true });
    }
  });
});

// Sarpanchs
app.get('/api/sarpanchs', (req, res) => {
  db.all('SELECT * FROM sarpanchs ORDER BY term DESC', (err, rows) => {
    if (err) {
      res.status(500).json({ error: err.message });
    } else {
      const sarpanchs = rows.map(s => ({
        ...s,
        achievements: JSON.parse(s.achievements),
        wardMembers: s.wardMembers ? JSON.parse(s.wardMembers) : []
      }));
      res.json(sarpanchs);
    }
  });
});

app.post('/api/sarpanchs', (req, res) => {
  const { id, name, term, photo, description, achievements, isCurrent, wardMembers } = req.body;
  db.run('INSERT INTO sarpanchs (id, name, term, photo, description, achievements, isCurrent, wardMembers) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
    [id, name, term, photo, description, JSON.stringify(achievements), isCurrent ? 1 : 0, JSON.stringify(wardMembers || [])], function(err) {
    if (err) {
      res.status(500).json({ error: err.message });
    } else {
      res.status(201).json({ id });
    }
  });
});

// Similar routes for other entities...

// Daily Posts
app.get('/api/daily-posts', (req, res) => {
  db.all('SELECT * FROM dailyPosts ORDER BY timestamp DESC', (err, rows) => {
    if (err) {
      res.status(500).json({ error: err.message });
    } else {
      res.json(rows);
    }
  });
});

app.post('/api/daily-posts', (req, res) => {
  const { id, content, imageUrl, timestamp, likes } = req.body;
  db.run('INSERT INTO dailyPosts (id, content, imageUrl, timestamp, likes) VALUES (?, ?, ?, ?, ?)',
    [id, content, imageUrl, timestamp, likes || 0], function(err) {
    if (err) {
      res.status(500).json({ error: err.message });
    } else {
      res.status(201).json({ id });
    }
  });
});

app.put('/api/daily-posts/:id', (req, res) => {
  const { content, imageUrl, timestamp, likes } = req.body;
  db.run('UPDATE dailyPosts SET content = ?, imageUrl = ?, timestamp = ?, likes = ? WHERE id = ?',
    [content, imageUrl, timestamp, likes, req.params.id], function(err) {
    if (err) {
      res.status(500).json({ error: err.message });
    } else {
      res.json({ success: true });
    }
  });
});

// Gallery
app.get('/api/gallery', (req, res) => {
  db.all('SELECT * FROM gallery ORDER BY id DESC', (err, rows) => {
    if (err) {
      res.status(500).json({ error: err.message });
    } else {
      res.json(rows);
    }
  });
});

app.post('/api/gallery', (req, res) => {
  const { id, url, type, caption } = req.body;
  db.run('INSERT INTO gallery (id, url, type, caption) VALUES (?, ?, ?, ?)',
    [id, url, type, caption], function(err) {
    if (err) {
      res.status(500).json({ error: err.message });
    } else {
      res.status(201).json({ id });
    }
  });
});

app.delete('/api/gallery/:id', (req, res) => {
  db.run('DELETE FROM gallery WHERE id = ?', [req.params.id], function(err) {
    if (err) {
      res.status(500).json({ error: err.message });
    } else {
      res.json({ success: true });
    }
  });
});

// File upload
app.post('/api/upload', upload.single('file'), (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'No file uploaded' });
    }
    const fileUrl = `/uploads/${req.file.filename}`;
    res.json({ url: fileUrl });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Village Stats
app.get('/api/village-stats', (req, res) => {
  db.get('SELECT * FROM villageStats WHERE id = 1', (err, row) => {
    if (err) {
      res.status(500).json({ error: err.message });
    } else {
      res.json(row);
    }
  });
});

app.post('/api/village-stats', (req, res) => {
  const { population, households, literacy, area } = req.body;
  db.run('INSERT OR REPLACE INTO villageStats (id, population, households, literacy, area) VALUES (1, ?, ?, ?, ?)',
    [population, households, literacy, area], function(err) {
    if (err) {
      res.status(500).json({ error: err.message });
    } else {
      res.status(201).json({ success: true });
    }
  });
});

// Hero Content
app.get('/api/hero-content', (req, res) => {
  db.get('SELECT * FROM heroContent WHERE id = 1', (err, row) => {
    if (err) {
      res.status(500).json({ error: err.message });
    } else {
      res.json(row);
    }
  });
});

app.post('/api/hero-content', (req, res) => {
  const { headline, subheadline, welcomeText } = req.body;
  db.run('INSERT OR REPLACE INTO heroContent (id, headline, subheadline, welcomeText) VALUES (1, ?, ?, ?)',
    [headline, subheadline, welcomeText], function(err) {
    if (err) {
      res.status(500).json({ error: err.message });
    } else {
      res.status(201).json({ success: true });
    }
  });
});

// Site Config
app.get('/api/site-config', (req, res) => {
  db.get('SELECT * FROM siteConfig WHERE id = 1', (err, row) => {
    if (err) {
      res.status(500).json({ error: err.message });
    } else {
      res.json(row);
    }
  });
});

app.post('/api/site-config', (req, res) => {
  const { announcementHeader, statsHeader, galleryHeader, villageMomentsHeader, forumHeader, historyHeader, dailyFeedHeader, footerText } = req.body;
  db.run('INSERT OR REPLACE INTO siteConfig (id, announcementHeader, statsHeader, galleryHeader, villageMomentsHeader, forumHeader, historyHeader, dailyFeedHeader, footerText) VALUES (1, ?, ?, ?, ?, ?, ?, ?, ?)',
    [announcementHeader, statsHeader, galleryHeader, villageMomentsHeader, forumHeader, historyHeader, dailyFeedHeader, footerText], function(err) {
    if (err) {
      res.status(500).json({ error: err.message });
    } else {
      res.status(201).json({ success: true });
    }
  });
});

// Forum
app.get('/api/forum', (req, res) => {
  db.all('SELECT * FROM forum ORDER BY timestamp DESC', (err, rows) => {
    if (err) {
      res.status(500).json({ error: err.message });
    } else {
      res.json(rows);
    }
  });
});

app.post('/api/forum', (req, res) => {
  const { id, user, message, timestamp, likes, category } = req.body;
  db.run('INSERT INTO forum (id, user, message, timestamp, likes, category) VALUES (?, ?, ?, ?, ?, ?)',
    [id, user, message, timestamp, likes || 0, category], function(err) {
    if (err) {
      res.status(500).json({ error: err.message });
    } else {
      res.status(201).json({ id });
    }
  });
});

app.put('/api/forum/:id', (req, res) => {
  const { user, message, timestamp, likes, category } = req.body;
  db.run('UPDATE forum SET user = ?, message = ?, timestamp = ?, likes = ?, category = ? WHERE id = ?',
    [user, message, timestamp, likes, category, req.params.id], function(err) {
    if (err) {
      res.status(500).json({ error: err.message });
    } else {
      res.json({ success: true });
    }
  });
});

// User Requests
app.get('/api/user-requests', (req, res) => {
  db.all('SELECT * FROM userRequests ORDER BY timestamp DESC', (err, rows) => {
    if (err) {
      res.status(500).json({ error: err.message });
    } else {
      res.json(rows);
    }
  });
});

app.post('/api/user-requests', (req, res) => {
  const { id, name, email, reason, timestamp, status } = req.body;
  db.run('INSERT INTO userRequests (id, name, email, reason, timestamp, status) VALUES (?, ?, ?, ?, ?, ?)',
    [id, name, email, reason, timestamp, status || 'pending'], function(err) {
    if (err) {
      res.status(500).json({ error: err.message });
    } else {
      res.status(201).json({ id });
    }
  });
});

app.put('/api/user-requests/:id', (req, res) => {
  const { name, email, reason, timestamp, status } = req.body;
  db.run('UPDATE userRequests SET name = ?, email = ?, reason = ?, timestamp = ?, status = ? WHERE id = ?',
    [name, email, reason, timestamp, status, req.params.id], function(err) {
    if (err) {
      res.status(500).json({ error: err.message });
    } else {
      res.json({ success: true });
    }
  });
});

// Approved Users
app.get('/api/approved-users', (req, res) => {
  db.all('SELECT * FROM approvedUsers', (err, rows) => {
    if (err) {
      res.status(500).json({ error: err.message });
    } else {
      res.json(rows);
    }
  });
});

app.post('/api/approved-users', (req, res) => {
  const { id, name, assignedId } = req.body;
  db.run('INSERT INTO approvedUsers (id, name, assignedId) VALUES (?, ?, ?)',
    [id, name, assignedId], function(err) {
    if (err) {
      res.status(500).json({ error: err.message });
    } else {
      res.status(201).json({ id });
    }
  });
});

app.delete('/api/approved-users/:id', (req, res) => {
  db.run('DELETE FROM approvedUsers WHERE id = ?', [req.params.id], function(err) {
    if (err) {
      res.status(500).json({ error: err.message });
    } else {
      res.json({ success: true });
    }
  });
});

// Ward Members
app.get('/api/ward-members', (req, res) => {
  db.all('SELECT * FROM wardMembers', (err, rows) => {
    if (err) {
      res.status(500).json({ error: err.message });
    } else {
      res.json(rows);
    }
  });
});

app.post('/api/ward-members', (req, res) => {
  const { id, name, photo, wardNumber, period } = req.body;
  db.run('INSERT INTO wardMembers (id, name, photo, wardNumber, period) VALUES (?, ?, ?, ?, ?)',
    [id, name, photo, wardNumber, period], function(err) {
    if (err) {
      res.status(500).json({ error: err.message });
    } else {
      res.status(201).json({ id });
    }
  });
});

app.delete('/api/ward-members/:id', (req, res) => {
  db.run('DELETE FROM wardMembers WHERE id = ?', [req.params.id], function(err) {
    if (err) {
      res.status(500).json({ error: err.message });
    } else {
      res.json({ success: true });
    }
  });
});

// Videos
app.get('/api/videos', (req, res) => {
  db.all('SELECT * FROM videos ORDER BY uploadedAt DESC', (err, rows) => {
    if (err) {
      res.status(500).json({ error: err.message });
    } else {
      res.json(rows);
    }
  });
});

app.post('/api/videos', (req, res) => {
  const { id, url, title, description, uploadedAt } = req.body;
  db.run('INSERT INTO videos (id, url, title, description, uploadedAt) VALUES (?, ?, ?, ?, ?)',
    [id, url, title, description, uploadedAt], function(err) {
    if (err) {
      res.status(500).json({ error: err.message });
    } else {
      res.status(201).json({ id });
    }
  });
});

app.delete('/api/videos/:id', (req, res) => {
  db.run('DELETE FROM videos WHERE id = ?', [req.params.id], function(err) {
    if (err) {
      res.status(500).json({ error: err.message });
    } else {
      res.json({ success: true });
    }
  });
});

// Catch-all handler: send back index.html for any non-API routes
app.get('*', (req, res) => {
  res.sendFile(path.join(process.cwd(), 'dist', 'index.html'));
});

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});