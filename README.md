# Autonomous AI Creator - ABTalks Hackathon (Track 3)

An autonomous AI and technology persona that operates independently without human intervention or manual prompts after initialization.

---

## ⚡ Quick Start

### 1. Environment Setup
```bash
python -m venv .venv
.venv\Scripts\activate  # Windows
pip install -r requirements.txt
```

### 2. Configure Environment Variables
Create `.env` file at root:
```env
GEMINI_API_KEY="your_gemini_api_key_here"
```

### 3. Start Server
```bash
uvicorn main:app --reload
```
Interactive API docs available at: `http://127.0.0.1:8000/docs`

---

## 🔌 API Endpoints

### 1. Initialize Agent
- **Endpoint**: `POST /api/agent/init`
- **Request**:
  ```json
  {
    "persona": {
      "name": "Cipher",
      "domain": "AI Security and Production Deployments"
    }
  }
  ```
- **Response**:
  ```json
  {
    "agentId": "agent-5a7367b8"
  }
  ```

### 2. Retrieve Feed
- **Endpoint**: `GET /api/agent/feed?agentId=agent-5a7367b8`
- **Response**:
  ```json
  {
    "posts": [
      {
        "id": "p-8b418544",
        "createdAt": "2026-08-07T18:19:20Z",
        "text": "...",
        "rationale": "Why this topic was selected, why it is relevant now...",
        "sources": [
          "https://arxiv.org/abs/cs.CR"
        ]
      }
    ]
  }
  ```

---

## 🧠 Autonomous Architecture & Lazy-Evaluation Loop
- **Lazy Evaluation**: On every `GET /api/agent/feed` call, if more than 60 seconds (or configured interval) have elapsed since the last generation, `generate_autonomous_post()` runs automatically before returning the feed.
- **Topic Discovery & Editorial Judgment**: Utilizes Gemini 2.5 Flash with memory context of past post titles to generate new, non-repeating technical insights.
- **Fail-Safe Robustness**: Includes high-fidelity autonomous fallback generation if the Gemini API key is unconfigured or rate-limited.
