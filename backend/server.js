const express = require('express');
const cors = require('cors');
const multer = require('multer');
const fetch = require('node-fetch');
const FormData = require('form-data');
const Database = require('better-sqlite3');
const path = require('path');
const fs = require('fs');

const app = express();
const PORT = process.env.PORT || 5000;

const TABSCANNER_API_KEY = process.env.TABSCANNER_API_KEY;
const TABSCANNER_API_URL = 'https://api.tabscanner.com/api/2';

const BETA_END_DATE = new Date('2026-01-01');
const BETA_SCAN_LIMIT = 5;
const FREE_SCAN_LIMIT = 2;
const PREMIUM_SCAN_LIMIT = 25;

function getScanLimit(isPremium) {
  if (Date.now() < BETA_END_DATE.getTime()) {
    return BETA_SCAN_LIMIT;
  }
  return isPremium ? PREMIUM_SCAN_LIMIT : FREE_SCAN_LIMIT;
}

const db = new Database(path.join(__dirname, 'scan_usage.db'));

db.exec(`
  CREATE TABLE IF NOT EXISTS scan_usage (
    user_id TEXT PRIMARY KEY,
    month TEXT NOT NULL,
    scan_count INTEGER DEFAULT 0,
    last_scan_at TEXT
  )
`);

const upload = multer({ 
  storage: multer.memoryStorage(),
  limits: { fileSize: 10 * 1024 * 1024 }
});

app.use(cors());
app.use(express.json());

function getCurrentMonth() {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
}

function getUserUsage(userId) {
  const currentMonth = getCurrentMonth();
  let row = db.prepare('SELECT * FROM scan_usage WHERE user_id = ?').get(userId);
  
  if (!row) {
    db.prepare('INSERT INTO scan_usage (user_id, month, scan_count) VALUES (?, ?, 0)').run(userId, currentMonth);
    return { userId, month: currentMonth, scanCount: 0 };
  }
  
  if (row.month !== currentMonth) {
    db.prepare('UPDATE scan_usage SET month = ?, scan_count = 0 WHERE user_id = ?').run(currentMonth, userId);
    return { userId, month: currentMonth, scanCount: 0 };
  }
  
  return { userId, month: row.month, scanCount: row.scan_count };
}

function incrementUserUsage(userId) {
  const currentMonth = getCurrentMonth();
  const now = new Date().toISOString();
  
  db.prepare(`
    INSERT INTO scan_usage (user_id, month, scan_count, last_scan_at) 
    VALUES (?, ?, 1, ?)
    ON CONFLICT(user_id) DO UPDATE SET 
      scan_count = CASE 
        WHEN month = ? THEN scan_count + 1 
        ELSE 1 
      END,
      month = ?,
      last_scan_at = ?
  `).run(userId, currentMonth, now, currentMonth, currentMonth, now);
  
  return getUserUsage(userId);
}

app.get('/', (req, res) => {
  res.json({ 
    status: 'MeineInflation Receipt Scanner API',
    version: '1.0.0'
  });
});

app.get('/api/scan/quota/:userId', (req, res) => {
  const { userId } = req.params;
  const isPremium = req.query.premium === 'true';
  
  if (!userId) {
    return res.status(400).json({ error: 'User ID required' });
  }
  
  const usage = getUserUsage(userId);
  const limit = getScanLimit(isPremium);
  const remaining = Math.max(0, limit - usage.scanCount);
  
  res.json({
    userId: usage.userId,
    month: usage.month,
    used: usage.scanCount,
    remaining,
    limit,
    isPremium,
    allowed: remaining > 0
  });
});

app.post('/api/scan/upload', upload.single('file'), async (req, res) => {
  const userId = req.body.userId || req.headers['x-user-id'];
  const isPremium = req.body.premium === 'true' || req.headers['x-premium'] === 'true';
  
  if (!userId) {
    return res.status(400).json({ error: 'User ID required' });
  }
  
  if (!TABSCANNER_API_KEY) {
    return res.status(500).json({ error: 'Server configuration error' });
  }
  
  const usage = getUserUsage(userId);
  const limit = getScanLimit(isPremium);
  if (usage.scanCount >= limit) {
    return res.status(429).json({ 
      error: isPremium ? 'Monatliches Limit erreicht' : 'Kostenloses Limit erreicht. Upgrade auf Premium für 25 Scans/Monat.',
      used: usage.scanCount,
      limit: limit,
      isPremium: isPremium,
      resetDate: getNextMonthFirstDay()
    });
  }
  
  if (!req.file) {
    return res.status(400).json({ error: 'No file uploaded' });
  }
  
  try {
    console.log(`[Upload] Processing file: ${req.file.originalname}, size: ${req.file.size} bytes`);
    
    const formData = new FormData();
    formData.append('file', req.file.buffer, {
      filename: req.file.originalname || 'receipt.jpg',
      contentType: req.file.mimetype
    });
    
    const response = await fetch(`${TABSCANNER_API_URL}/process`, {
      method: 'POST',
      headers: {
        'apikey': TABSCANNER_API_KEY
      },
      body: formData
    });
    
    const data = await response.json();
    console.log('[Upload] Tabscanner response:', JSON.stringify(data));
    
    if (data.token) {
      res.json({
        success: true,
        token: data.token,
        message: data.message,
        warning: data.message && data.message.includes('dimension') ? data.message : null
      });
    } else {
      console.error('[Upload] No token received:', data);
      res.status(400).json({
        success: false,
        error: data.message || 'Upload failed'
      });
    }
  } catch (error) {
    console.error('[Upload] Error:', error);
    res.status(500).json({ 
      success: false, 
      error: 'Server error during upload' 
    });
  }
});

app.get('/api/scan/result/:token', async (req, res) => {
  const { token } = req.params;
  const userId = req.query.userId || req.headers['x-user-id'];
  
  if (!token) {
    return res.status(400).json({ error: 'Token required' });
  }
  
  if (!TABSCANNER_API_KEY) {
    return res.status(500).json({ error: 'Server configuration error' });
  }
  
  try {
    console.log(`[Result] Fetching result for token: ${token}`);
    
    const response = await fetch(`https://api.tabscanner.com/api/result/${token}`, {
      method: 'GET',
      headers: {
        'apikey': TABSCANNER_API_KEY
      }
    });
    
    const data = await response.json();
    console.log('[Result] Tabscanner response status:', data.status);
    
    if (data.status === 'done') {
      console.log('[Result] Line items found:', data.result?.lineItems?.length || 0);
      
      if (userId) {
        incrementUserUsage(userId);
      }
      
      const parsed = parseReceiptData(data.result);
      console.log('[Result] Parsed items:', parsed.lineItems?.length || 0);
      
      res.json({
        success: true,
        status: 'done',
        result: parsed
      });
    } else if (data.status === 'pending') {
      res.json({
        success: true,
        status: 'pending',
        message: 'Still processing...'
      });
    } else {
      res.json({
        success: false,
        status: data.status,
        error: data.message || 'Processing failed'
      });
    }
  } catch (error) {
    console.error('Result fetch error:', error);
    res.status(500).json({ 
      success: false, 
      error: 'Server error fetching result' 
    });
  }
});

function getNextMonthFirstDay() {
  const now = new Date();
  const nextMonth = new Date(now.getFullYear(), now.getMonth() + 1, 1);
  return nextMonth.toISOString().split('T')[0];
}

function parseReceiptData(result) {
  const parsed = {
    establishment: result.establishment || null,
    date: parseGermanDate(result.date),
    total: parseGermanNumber(result.total),
    subtotal: parseGermanNumber(result.subTotal),
    tax: parseGermanNumber(result.tax),
    lineItems: []
  };

  if (result.lineItems && Array.isArray(result.lineItems)) {
    parsed.lineItems = result.lineItems.map(item => ({
      description: cleanDescription(item.descClean || item.desc || ''),
      quantity: parseQuantity(item.qty),
      unitPrice: parseGermanNumber(item.price) || parseGermanNumber(item.lineTotal),
      lineTotal: parseGermanNumber(item.lineTotal),
      unit: detectUnit(item.descClean || item.desc || '', item.qty)
    })).filter(item => item.description && item.description.trim().length > 0);
  }

  return parsed;
}

function parseGermanDate(dateStr) {
  if (!dateStr) return null;
  
  const patterns = [
    /(\d{2})\.(\d{2})\.(\d{4})/,
    /(\d{2})\.(\d{2})\.(\d{2})/,
    /(\d{4})-(\d{2})-(\d{2})/
  ];

  for (const pattern of patterns) {
    const match = dateStr.match(pattern);
    if (match) {
      if (pattern === patterns[0]) {
        return `${match[3]}-${match[2]}-${match[1]}`;
      } else if (pattern === patterns[1]) {
        const year = parseInt(match[3]) > 50 ? `19${match[3]}` : `20${match[3]}`;
        return `${year}-${match[2]}-${match[1]}`;
      } else {
        return `${match[1]}-${match[2]}-${match[3]}`;
      }
    }
  }
  
  return null;
}

function parseGermanNumber(str) {
  if (!str) return null;
  
  const cleaned = str.toString()
    .replace(/[€$]/g, '')
    .replace(/\s/g, '')
    .trim();
  
  if (cleaned.includes(',') && cleaned.includes('.')) {
    if (cleaned.lastIndexOf(',') > cleaned.lastIndexOf('.')) {
      return parseFloat(cleaned.replace(/\./g, '').replace(',', '.'));
    } else {
      return parseFloat(cleaned.replace(/,/g, ''));
    }
  } else if (cleaned.includes(',')) {
    return parseFloat(cleaned.replace(',', '.'));
  } else {
    return parseFloat(cleaned);
  }
}

function parseQuantity(qty) {
  if (!qty) return 1;
  const parsed = parseFloat(qty.toString().replace(',', '.'));
  return isNaN(parsed) ? 1 : parsed;
}

function cleanDescription(desc) {
  return desc
    .replace(/\s+/g, ' ')
    .replace(/^\d+\s*[xX*]\s*/, '')
    .trim();
}

function detectUnit(description, qty) {
  const desc = description.toLowerCase();
  
  if (desc.includes('kg') || desc.includes('kilo')) return 'kg';
  if (desc.includes(' g ') || desc.match(/\d+g\b/)) return 'g';
  if (desc.includes('liter') || desc.includes(' l ') || desc.match(/\d+l\b/)) return 'l';
  if (desc.includes('ml') || desc.match(/\d+ml\b/)) return 'ml';
  if (desc.includes('stk') || desc.includes('stück')) return 'Stk';
  if (desc.includes('packung') || desc.includes('pkg')) return 'Pkg';
  
  if (qty && qty !== 1) return 'Stk';
  
  return null;
}

app.listen(PORT, '0.0.0.0', () => {
  console.log(`Receipt Scanner API running on port ${PORT}`);
  if (!TABSCANNER_API_KEY) {
    console.warn('WARNING: TABSCANNER_API_KEY not set!');
  }
});
