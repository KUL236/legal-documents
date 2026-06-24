require('dotenv').config();
const express = require('express');
const cors = require('cors');
const fileUpload = require('express-fileupload');
const path = require('path');
const fs = require('fs');
const os = require('os');

const analyzeRoutes = require('./routes/analyze');
const chatRoutes = require('./routes/chat');
const ocrRoutes = require('./routes/ocr');
const groqChatRoutes = require('./routes/groqChat');

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors({
  origin: ['http://localhost:3000', 'http://localhost:5173'],
  credentials: true
}));
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));
app.use(fileUpload({
  limits: { fileSize: 20 * 1024 * 1024 },
  useTempFiles: true,
  tempFileDir: os.tmpdir(),
  createParentPath: true,
  abortOnLimit: true,
  safeFileNames: true,
  preserveExtension: true
}));

// Ensure uploads directory exists
const uploadsDir = path.join(__dirname, 'uploads');
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}

// Routes
app.use('/api/analyze', analyzeRoutes);
app.use('/api/chat', chatRoutes);
app.use('/api/ocr', ocrRoutes);
app.use('/api/groq-chat', groqChatRoutes);  // New Groq-powered chatbot

// Health check
app.get('/api/health', (req, res) => {
  res.json({ 
    status: 'ok', 
    message: 'Nyaya AI Backend is running',
    features: ['document-analysis', 'chat', 'ocr', 'groq-chatbot'],
    services: {
      ai: Boolean(process.env.ANTHROPIC_API_KEY || process.env.GROQ_API_KEY),
      scannedDocumentOcr: Boolean(process.env.OCR_SPACE_API_KEY)
    },
    timestamp: new Date().toISOString()
  });
});

app.listen(PORT, () => {
  console.log(`\n🏛️  Nyaya AI Backend running on http://localhost:${PORT}`);
  console.log(`📡 API Health: http://localhost:${PORT}/api/health`);
  console.log(`🤖 Groq Chatbot: http://localhost:${PORT}/api/groq-chat\n`);
});
