const express = require('express');
const router = express.Router();
const { extractTextFromFile } = require('../services/ocrService');
const { analyzeDocument } = require('../services/legalAnalysis');

// POST /api/analyze - Main document analysis endpoint
router.post('/', async (req, res) => {
  try {
    if (!req.files || !req.files.document) {
      return res.status(400).json({ 
        error: 'No document uploaded',
        message: 'Please upload a document file (PDF, JPG, PNG)' 
      });
    }

    const file = req.files.document;
    const language = req.body.language || 'en';

    console.log(`📄 Analyzing document: ${file.name} (${file.size} bytes)`);

    // Step 1: Extract text via OCR
    let extractionResult;
    try {
      extractionResult = await extractTextFromFile(file, language);
    } catch (ocrError) {
      return res.status(422).json({
        error: 'Text extraction failed',
        message: ocrError.message
      });
    }

    if (!extractionResult.text || extractionResult.text.trim().length < 10) {
      return res.status(422).json({
        error: 'No text found',
        message: 'Could not extract readable text from the document. Please ensure the document is clear and not handwritten.'
      });
    }

    console.log(`✅ Extracted ${extractionResult.wordCount} words`);

    // Step 2: AI Analysis with RAG
    let analysisResult;
    try {
      analysisResult = await analyzeDocument(extractionResult.text, language);
    } catch (aiError) {
      return res.status(500).json({
        error: 'AI analysis failed',
        message: aiError.message
      });
    }

    console.log(`🤖 Analysis complete. Risk: ${analysisResult.riskLevel}`);

    res.json({
      success: true,
      extraction: {
        text: extractionResult.text,
        wordCount: extractionResult.wordCount,
        confidence: extractionResult.confidence,
        method: extractionResult.method
      },
      analysis: analysisResult,
      fileName: file.name,
      fileSize: file.size,
      analyzedAt: new Date().toISOString()
    });

  } catch (error) {
    console.error('Analysis error:', error);
    res.status(500).json({
      error: 'Internal server error',
      message: error.message
    });
  }
});

// POST /api/analyze/text - Analyze plain text (no file upload)
router.post('/text', async (req, res) => {
  try {
    const { text, language = 'en' } = req.body;

    if (!text || text.trim().length < 20) {
      return res.status(400).json({
        error: 'Text too short',
        message: 'Please provide at least 20 characters of legal text'
      });
    }

    const analysisResult = await analyzeDocument(text, language);

    res.json({
      success: true,
      extraction: {
        text,
        wordCount: text.split(/\s+/).length,
        confidence: 100,
        method: 'direct-input'
      },
      analysis: analysisResult,
      analyzedAt: new Date().toISOString()
    });

  } catch (error) {
    console.error('Text analysis error:', error);
    res.status(500).json({
      error: 'Analysis failed',
      message: error.message
    });
  }
});

module.exports = router;
