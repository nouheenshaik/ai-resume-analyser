# AI Resume Analyser

![Node.js](https://img.shields.io/badge/Node.js-339933?style=flat&logo=nodedotjs&logoColor=white)
![Express](https://img.shields.io/badge/Express-000000?style=flat&logo=express&logoColor=white)
![Claude AI](https://img.shields.io/badge/Claude_AI-D97706?style=flat&logo=anthropic&logoColor=white)

An AI-powered resume analyser that scores your resume, identifies strengths and weaknesses, checks ATS compatibility, and gives tailored feedback — all using Claude AI.

---

## Features

- Upload PDF or TXT resume, or paste text directly
- Optional job description input for tailored keyword matching
- Overall score out of 100 with label (Excellent / Good / Average / Needs Work)
- Section-by-section scores: Experience, Education, Skills, Formatting
- ATS (Applicant Tracking System) compatibility score
- Found vs missing keywords
- Top single improvement suggestion
- Clean, responsive single-page UI

## Tech Stack

| Layer | Technology |
|-------|------------|
| Backend | Node.js, Express |
| AI | Anthropic Claude API |
| File parsing | multer, pdf-parse |
| Frontend | HTML, CSS, Vanilla JS |

## Project Structure

```
ai-resume-analyser/
├── server/
│   ├── index.js          # Express server + AI analysis endpoints
│   ├── package.json
│   └── .env.example
├── client/
│   └── index.html        # Complete frontend UI
├── .gitignore
└── README.md
```

## Getting Started

### Prerequisites
- Node.js v18+
- Anthropic API key — get one free at [console.anthropic.com](https://console.anthropic.com)

### Setup

```bash
git clone https://github.com/YOUR_USERNAME/ai-resume-analyser.git
cd ai-resume-analyser/server
npm install
cp .env.example .env
```

Add your API key to `.env`:

```env
ANTHROPIC_API_KEY=your_key_here
PORT=5000
```

### Run

```bash
node index.js
```

Open `client/index.html` in your browser.

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/analyse` | Upload PDF/TXT file for analysis |
| POST | `/analyse-text` | Send resume as plain text JSON |

## License
MIT © YOUR_NAME
