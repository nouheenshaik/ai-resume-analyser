require('dotenv').config();
const express = require('express');
const cors = require('cors');
const multer = require('multer');
const pdfParse = require('pdf-parse');
const Anthropic = require('@anthropic-ai/sdk');
const fs = require('fs');
const path = require('path');

const app = express();
app.use(cors());
app.use(express.json());

// Serve frontend statically
app.use(express.static(path.join(__dirname, '../client')));

const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });

// Multer — accept PDF and TXT, max 5MB
const upload = multer({
  dest: 'uploads/',
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    const allowed = ['application/pdf', 'text/plain'];
    allowed.includes(file.mimetype) ? cb(null, true) : cb(new Error('Only PDF and TXT files allowed'));
  }
});

// Extract text from uploaded file
async function extractText(file) {
  if (file.mimetype === 'application/pdf') {
    const buffer = fs.readFileSync(file.path);
    const data = await pdfParse(buffer);
    return data.text;
  } else {
    return fs.readFileSync(file.path, 'utf-8');
  }
}

// Clean up uploaded file
function cleanup(filePath) {
  try { fs.unlinkSync(filePath); } catch {}
}

// POST /analyse — main endpoint
app.post('/analyse', upload.single('resume'), async (req, res) => {
  if (!req.file) return res.status(400).json({ error: 'No file uploaded' });

  const jobDescription = req.body.jobDescription || '';

  try {
    const resumeText = await extractText(req.file);
    cleanup(req.file.path);

    if (!resumeText || resumeText.trim().length < 50) {
      return res.status(400).json({ error: 'Could not extract enough text from the file.' });
    }

    const jobContext = jobDescription.trim()
      ? `The candidate is applying for this role:\n"""\n${jobDescription}\n"""\n\n`
      : '';

    const prompt = `You are an expert hiring manager and resume coach with 15+ years of experience.

${jobContext}Analyse the following resume and respond ONLY with a valid JSON object in this exact format:

{
  "overallScore": <number 0-100>,
  "scoreLabel": "<Excellent|Good|Average|Needs Work>",
  "summary": "<2-3 sentence honest overall assessment>",
  "strengths": ["<strength 1>", "<strength 2>", "<strength 3>"],
  "improvements": ["<improvement 1>", "<improvement 2>", "<improvement 3>"],
  "keywords": {
    "found": ["<keyword1>", "<keyword2>", "<keyword3>", "<keyword4>", "<keyword5>"],
    "missing": ["<keyword1>", "<keyword2>", "<keyword3>"]
  },
  "sections": {
    "experience": { "score": <0-100>, "comment": "<one line feedback>" },
    "education": { "score": <0-100>, "comment": "<one line feedback>" },
    "skills": { "score": <0-100>, "comment": "<one line feedback>" },
    "formatting": { "score": <0-100>, "comment": "<one line feedback>" }
  },
  "atsScore": <number 0-100>,
  "topSuggestion": "<single most important actionable suggestion>"
}

Resume:
"""
${resumeText}
"""

Return ONLY the JSON. No explanation, no markdown, no extra text.`;

    const message = await client.messages.create({
      model: 'claude-sonnet-4-6',
      max_tokens: 1024,
      messages: [{ role: 'user', content: prompt }]
    });

    const raw = message.content[0].text.trim();
    const jsonStart = raw.indexOf('{');
    const jsonEnd = raw.lastIndexOf('}');
    const jsonStr = raw.slice(jsonStart, jsonEnd + 1);
    const result = JSON.parse(jsonStr);

    res.json({ success: true, result });

  } catch (err) {
    cleanup(req.file?.path);
    console.error(err);
    res.status(500).json({ error: err.message || 'Analysis failed. Please try again.' });
  }
});

// POST /analyse-text — paste resume as plain text
app.post('/analyse-text', async (req, res) => {
  const { resumeText, jobDescription } = req.body;
  if (!resumeText || resumeText.trim().length < 50) {
    return res.status(400).json({ error: 'Resume text is too short.' });
  }

  try {
    const jobContext = jobDescription?.trim()
      ? `The candidate is applying for this role:\n"""\n${jobDescription}\n"""\n\n`
      : '';

    const prompt = `You are an expert hiring manager and resume coach with 15+ years of experience.

${jobContext}Analyse the following resume and respond ONLY with a valid JSON object in this exact format:

{
  "overallScore": <number 0-100>,
  "scoreLabel": "<Excellent|Good|Average|Needs Work>",
  "summary": "<2-3 sentence honest overall assessment>",
  "strengths": ["<strength 1>", "<strength 2>", "<strength 3>"],
  "improvements": ["<improvement 1>", "<improvement 2>", "<improvement 3>"],
  "keywords": {
    "found": ["<keyword1>", "<keyword2>", "<keyword3>", "<keyword4>", "<keyword5>"],
    "missing": ["<keyword1>", "<keyword2>", "<keyword3>"]
  },
  "sections": {
    "experience": { "score": <0-100>, "comment": "<one line feedback>" },
    "education": { "score": <0-100>, "comment": "<one line feedback>" },
    "skills": { "score": <0-100>, "comment": "<one line feedback>" },
    "formatting": { "score": <0-100>, "comment": "<one line feedback>" }
  },
  "atsScore": <number 0-100>,
  "topSuggestion": "<single most important actionable suggestion>"
}

Resume:
"""
${resumeText}
"""

Return ONLY the JSON. No explanation, no markdown, no extra text.`;

    const message = await client.messages.create({
      model: 'claude-sonnet-4-6',
      max_tokens: 1024,
      messages: [{ role: 'user', content: prompt }]
    });

    const raw = message.content[0].text.trim();
    const jsonStart = raw.indexOf('{');
    const jsonEnd = raw.lastIndexOf('}');
    const jsonStr = raw.slice(jsonStart, jsonEnd + 1);
    const result = JSON.parse(jsonStr);

    res.json({ success: true, result });

  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message || 'Analysis failed. Please try again.' });
  }
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server running on http://localhost:${PORT}`));
