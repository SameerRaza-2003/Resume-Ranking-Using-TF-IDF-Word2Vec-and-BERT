# Resume Ranking with BM25, Word2Vec, BERT, TF-IDF & GPT-4o-mini

This project is a powerful web application that allows recruiters and HR professionals to **rank resumes against a job description** using multiple traditional AI/IR models like **BM25**, **Word2Vec**, **BERT**, and **TF-IDF**. It also includes optional **GPT-4o-mini powered LLM evaluation** for deeper reasoning.

## 🚀 Features

- 📄 Upload multiple resumes (PDF, DOCX, TXT).
- 📝 Paste a job description.
- ⚙️ Choose ranking algorithm(s): `TF-IDF`, `BM25`, `Word2Vec`, `BERT`.
- 📊 View ranked results with similarity scores.
- 🤖 Optional LLM evaluation with **OpenAI (GPT-4o-mini)**: classifies resumes as Good/Bad fits and explains why.
- 🎓 Education section: Learn how Vector Space Models work.

---

## 🏗️ Architecture

The project has been refactored into a modern stack:
- **Backend:** FastAPI (Python) exposing RESTful endpoints (`/api/rank`, `/api/evaluate`).
- **Frontend:** React (Vite) with a sleek glassmorphism UI.

---

## 📦 Dependencies & Setup

### 1. Environment Variables
In the root directory, create a `.env` file and add your OpenAI API key:
```env
OPENAI_API_KEY=sk-your-key-here
```

### 2. Backend Setup
Make sure the following modules are available in your environment (Python 3.10 recommended).
```bash
# Install dependencies
pip install -r requirements.txt

# Start the FastAPI server
cd backend
fastapi dev main.py
```
*The backend will run on http://localhost:8000.*

### 3. Frontend Setup
In a new terminal window, navigate to the `frontend` folder.
```bash
cd frontend

# Install dependencies (React, Axios, Lucide-React, etc.)
npm install

# Start the Vite development server
npm run dev
```
*The React app will be available on http://localhost:5173.*

---

## 💡 Algorithms Explained

- **TF-IDF**: Term Frequency - Inverse Document Frequency. Scores unique keywords.
- **BM25**: Probabilistic IR model for ranking based on token overlap and frequency with saturation.
- **Word2Vec**: Uses average word embeddings for each resume and compares it with the job vector contextually.
- **BERT**: Transformer-based deep semantic comparison.
- **GPT-4o-mini (LLM)**: Post-ranking layer using an LLM to reason about the fit.
