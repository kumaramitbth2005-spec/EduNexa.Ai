const crypto = require('crypto');
const pdfParse = require('pdf-parse');

const computeFileHash = (buffer) =>
  crypto.createHash('sha256').update(buffer).digest('hex');

const extractHeadingsFromText = (text = '') => {
  const lines = text.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
  const headings = [];
  const seen = new Set();

  for (const line of lines) {
    if (line.length < 3 || line.length > 100) continue;
    const isUnitOrChapter = /^(unit|chapter|module|section|part)\s+[0-9ivx]+[:.\-\s]/i.test(line);
    const isMarkdownHeading = /^#{1,4}\s+.+/.test(line);
    const isAllCapsHeading =
      /^[A-Z0-9\s:&,\-()]{5,70}$/.test(line) &&
      /[A-Z]{3,}/.test(line) &&
      !/^\d+\./.test(line);

    if (isUnitOrChapter || isMarkdownHeading || isAllCapsHeading) {
      const clean = line.replace(/^#{1,4}\s+/, '').trim();
      if (!seen.has(clean.toLowerCase())) {
        seen.add(clean.toLowerCase());
        headings.push({
          title: clean,
          level: isUnitOrChapter ? 1 : 2,
        });
      }
    }
  }
  return headings.slice(0, 60);
};

const extractQuestionsFromText = (text = '') => {
  const lines = text.split(/\r?\n/);
  const questions = [];
  let current = null;
  let currentSection = '';

  const questionStartRe = /^\s*(?:Q(?:uestion)?\s*\.?\s*(\d+)[).:\-\s]+|(\d{1,3})\s*[).]\s+)(.+)$/i;
  const optionRe = /^\s*(?:\(?([a-dA-D])\)|([a-dA-D])[.)])\s+(.+)$/;
  const sectionRe = /^(?:unit|section|part|module)\s+[a-z0-9ivx]+[:.\-\s]*(.*)$/i;

  const pushCurrent = () => {
    if (current && current.text.trim().length >= 5) {
      questions.push({
        number: current.number,
        text: current.text.trim(),
        section: current.section,
        options: current.options,
      });
    }
    current = null;
  };

  for (const rawLine of lines) {
    const line = rawLine.trim();
    if (!line) continue;

    if (sectionRe.test(line) && line.length <= 90) {
      currentSection = line;
    }

    const qMatch = line.match(questionStartRe);
    if (qMatch) {
      pushCurrent();
      const num = qMatch[1] || qMatch[2] || String(questions.length + 1);
      const body = qMatch[3] || '';
      current = {
        number: num,
        text: body,
        section: currentSection,
        options: [],
      };
      continue;
    }

    if (current) {
      const optMatch = line.match(optionRe);
      if (optMatch) {
        current.options.push(`${(optMatch[1] || optMatch[2]).toUpperCase()}) ${optMatch[3].trim()}`);
      } else if (!sectionRe.test(line) && current.text.length < 1200) {
        current.text += ' ' + line;
      }
    }
  }

  pushCurrent();

  // Fallback: if no numbered questions matched, capture standalone "?" sentences
  if (questions.length === 0) {
    const sentences = text.split(/(?<=[?])\s+/);
    let idx = 1;
    for (const s of sentences) {
      const clean = s.replace(/\s+/g, ' ').trim();
      if (clean.endsWith('?') && clean.length >= 12 && clean.length <= 600) {
        questions.push({
          number: String(idx++),
          text: clean,
          section: '',
          options: [],
        });
      }
    }
  }

  return questions;
};

const extractPdfStudyContent = async (buffer) => {
  const parsed = await pdfParse(buffer);
  const rawText = (parsed?.text || '').trim();
  const pageCount = parsed?.numpages || 1;

  if (!rawText || rawText.length < 20) {
    return {
      text: '',
      pageCount,
      headings: [],
      questions: [],
      isScanned: true,
      extractionMethod: 'pdf-parse',
      processingStatus: 'failed',
      processingError:
        'No selectable text found in PDF (likely a scanned image-only PDF). You can still view/download the original PDF or retry extraction after OCR.',
    };
  }

  const headings = extractHeadingsFromText(rawText);
  const questions = extractQuestionsFromText(rawText);

  return {
    text: rawText,
    pageCount,
    headings,
    questions,
    isScanned: false,
    extractionMethod: 'pdf-parse',
    processingStatus: 'completed',
    processingError: '',
  };
};

module.exports = {
  computeFileHash,
  extractHeadingsFromText,
  extractQuestionsFromText,
  extractPdfStudyContent,
};
