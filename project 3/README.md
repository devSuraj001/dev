# Election Process Education Assistant

Interactive web assistant that explains election timelines, key steps, and voter readiness in simple language.

## Features
- Conversational election Q&A with safe local fallback knowledge.
- Optional Google Gemini enhancement (`GOOGLE_API_KEY`) for richer responses.
- Interactive timeline and readiness quiz.
- Security protections: CSP security headers, in-memory API rate limiting, payload size and input validation.
- Automated tests for assistant logic and API routes.

## Run
```bash
npm test
npm start
```

Open: `http://localhost:3000`

## Environment (optional)

```bash
export GOOGLE_API_KEY=your_google_api_key
export PORT=3000
```
