const express = require('express');
const router = express.Router();
const { chatWithDocument } = require('../services/legalAnalysis');

// POST /api/chat - Chat with document
router.post('/', async (req, res) => {
  try {
    const { documentText, question, chatHistory = [], language = 'en' } = req.body;

    if (!documentText || typeof documentText !== 'string') {
      return res.status(400).json({ error: 'Document text required' });
    }
    if (!question || typeof question !== 'string') {
      return res.status(400).json({ error: 'Question required' });
    }
    if (question.length > 4000 || documentText.length > 250000) {
      return res.status(413).json({ error: 'Chat input is too large' });
    }

    const result = await chatWithDocument(documentText, question, chatHistory, language);

    res.json({
      success: true,
      answer: result.answer,
      relevantLaws: result.relevantLaws,
      timestamp: new Date().toISOString()
    });

  } catch (error) {
    console.error('Chat error:', error);
    res.status(500).json({
      error: 'Chat failed',
      message: error.message
    });
  }
});

module.exports = router;
