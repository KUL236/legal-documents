const Tesseract = require('tesseract.js');
const pdfParse = require('pdf-parse');
const fsp = require('fs/promises');
const path = require('path');

const OCR_SPACE_URL = 'https://api.ocr.space/parse/image';
const MIN_USEFUL_TEXT_LENGTH = 40;

async function extractTextFromImage(filePath) {
  try {
    const result = await Tesseract.recognize(filePath, 'eng+hin', {
      logger: () => {},
      langPath: path.join(__dirname, '..')
    });
    return {
      text: result.data.text,
      confidence: result.data.confidence,
      method: 'tesseract-ocr'
    };
  } catch (error) {
    throw new Error(`OCR failed: ${error.message}`);
  }
}

async function extractTextFromPDF(filePath) {
  try {
    const dataBuffer = await fsp.readFile(filePath);
    const data = await pdfParse(dataBuffer);
    return {
      text: data.text,
      pages: data.numpages,
      method: 'pdf-parse',
      confidence: 95
    };
  } catch (error) {
    throw new Error(`PDF extraction failed: ${error.message}`);
  }
}

function getOcrSpaceLanguage(language) {
  return language === 'hi' ? 'hin' : 'eng';
}

async function extractWithOcrSpace(filePath, fileName, mimeType, language = 'en') {
  if (!process.env.OCR_SPACE_API_KEY) {
    throw new Error('OCR_SPACE_API_KEY is not configured');
  }

  const buffer = await fsp.readFile(filePath);
  const form = new FormData();
  form.append('apikey', process.env.OCR_SPACE_API_KEY);
  form.append('language', getOcrSpaceLanguage(language));
  form.append('isOverlayRequired', 'false');
  form.append('detectOrientation', 'true');
  form.append('scale', 'true');
  form.append('OCREngine', '2');
  form.append('file', new Blob([buffer], { type: mimeType }), fileName);

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 120000);

  try {
    const response = await fetch(OCR_SPACE_URL, {
      method: 'POST',
      body: form,
      signal: controller.signal
    });

    if (!response.ok) {
      throw new Error(`OCR API returned HTTP ${response.status}`);
    }

    const data = await response.json();
    if (data.IsErroredOnProcessing) {
      const message = Array.isArray(data.ErrorMessage)
        ? data.ErrorMessage.join(' ')
        : data.ErrorMessage;
      throw new Error(message || 'OCR API could not process this document');
    }

    const text = (data.ParsedResults || [])
      .map(result => result.ParsedText || '')
      .join('\n\n')
      .trim();

    if (!text) {
      throw new Error('OCR API did not find readable text');
    }

    return {
      text,
      confidence: null,
      method: 'ocr-space-api',
      pages: data.ParsedResults?.length
    };
  } finally {
    clearTimeout(timeout);
  }
}

function getMimeType(file, ext) {
  if (file.mimetype) return file.mimetype;
  if (ext === '.pdf') return 'application/pdf';
  if (ext === '.png') return 'image/png';
  if (ext === '.webp') return 'image/webp';
  if (ext === '.bmp') return 'image/bmp';
  if (ext === '.tif' || ext === '.tiff') return 'image/tiff';
  return 'image/jpeg';
}

async function safeDelete(filePath) {
  if (!filePath) return;
  try {
    await fsp.unlink(filePath);
  } catch (error) {
    if (error.code !== 'ENOENT') {
      console.warn(`Could not remove temporary upload ${filePath}:`, error.message);
    }
  }
}

async function extractTextFromFile(file, language = 'en') {
  const ext = path.extname(file.name).toLowerCase();
  const supportedExtensions = ['.pdf', '.jpg', '.jpeg', '.png', '.bmp', '.tiff', '.tif', '.webp'];
  if (!supportedExtensions.includes(ext)) {
    throw new Error(`Unsupported file type: ${ext || 'unknown'}`);
  }

  const filePath = file.tempFilePath;
  if (!file.tempFilePath) {
    throw new Error('Upload temporary file is unavailable');
  }

  try {
    let result;

    if (ext === '.pdf') {
      result = await extractTextFromPDF(filePath);
      const parsedText = cleanText(result.text || '');

      if (parsedText.length < MIN_USEFUL_TEXT_LENGTH && process.env.OCR_SPACE_API_KEY) {
        result = await extractWithOcrSpace(
          filePath,
          file.name,
          getMimeType(file, ext),
          language
        );
      } else {
        result.text = parsedText;
      }
    } else {
      let localResult;
      try {
        localResult = await extractTextFromImage(filePath);
      } catch (error) {
        console.warn('Local OCR failed; trying OCR API:', error.message);
      }

      const localText = cleanText(localResult?.text || '');
      if (
        process.env.OCR_SPACE_API_KEY &&
        (localText.length < MIN_USEFUL_TEXT_LENGTH || (localResult?.confidence || 0) < 35)
      ) {
        try {
          result = await extractWithOcrSpace(
            filePath,
            file.name,
            getMimeType(file, ext),
            language
          );
        } catch (apiError) {
          if (!localText) throw apiError;
          result = { ...localResult, text: localText };
        }
      } else {
        result = { ...localResult, text: localText };
      }
    }

    result.text = cleanText(result.text || '');
    result.wordCount = result.text ? result.text.split(/\s+/).length : 0;
    result.characterCount = result.text.length;
    return result;
  } finally {
    await safeDelete(filePath);
  }
}

function cleanText(text) {
  return text
    .replace(/\r\n/g, '\n')
    .replace(/\n{3,}/g, '\n\n')
    .replace(/[^\S\n]{2,}/g, ' ')
    .trim();
}

module.exports = {
  extractTextFromFile,
  extractTextFromImage,
  extractTextFromPDF,
  extractWithOcrSpace
};
