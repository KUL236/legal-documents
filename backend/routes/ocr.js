const express = require('express');
const router = express.Router();
const { extractTextFromFile } = require('../services/ocrService');

// POST /api/ocr - Extract text only
router.post('/', async (req, res) => {
  try {
    if (!req.files || !req.files.document) {
      return res.status(400).json({ error: 'No document uploaded' });
    }

    const file = req.files.document;
    const language = req.body.language || 'en';
    const result = await extractTextFromFile(file, language);

    res.json({
      success: true,
      text: result.text,
      wordCount: result.wordCount,
      confidence: result.confidence,
      method: result.method
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;
