from fastapi import FastAPI, UploadFile, File, Form, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from typing import List
import os
from dotenv import load_dotenv

import backend.extraction as extraction
import backend.applyprocessing as ap
import backend.querypre as querypre
from backend.bma import applybm25
import backend.word2vec as w2v
import backend.bert as bert
from backend.tfidf import apply_tfidf
from backend.llm_utils import explain_with_openai, rank_with_openai

load_dotenv()

app = FastAPI(title="Resume Ranker API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.post("/api/rank")
async def rank_resumes(
    job_description: str = Form(...),
    algorithms: str = Form(...),  # Comma separated list like "BM25,TF-IDF"
    files: List[UploadFile] = File(...)
):
    try:
        algo_list = [a.strip() for a in algorithms.split(",")]
        
        # 1. Extract text from files
        df1 = extraction.extract_text(files)
        if df1.empty:
            raise HTTPException(status_code=400, detail="No readable text found in uploaded files.")

        # 2. Preprocess resumes
        preprocesseddf = ap.preprocess_resumes(df1)
        processed_text_list = preprocesseddf['Processed Text'].tolist()
        
        # 3. Preprocess job query
        job_query = querypre.preprocess(job_description)

        results = {}
        file_names = df1['File Name'].tolist()
        resume_texts = df1['Resume Text'].tolist()

        for algo in algo_list:
            scores = []
            if algo == "BM25":
                bm25_scores = applybm25(processed_text_list, job_query)
                scores = list(bm25_scores)
            
            elif algo == "TF-IDF":
                scores = apply_tfidf(processed_text_list, job_query)
                
            elif algo == "Word2Vec":
                model = w2v.train_word2vec([tokens for tokens in processed_text_list])
                resume_vectors = [w2v.get_average_vector(tokens, model) for tokens in processed_text_list]
                job_vector = w2v.get_average_vector(job_query, model)
                from sklearn.metrics.pairwise import cosine_similarity
                similarities = [cosine_similarity([resume_vector], [job_vector])[0][0] for resume_vector in resume_vectors]
                scores = similarities

            elif algo == "BERT":
                similarities = bert.applybert(resume_texts, job_description)
                scores = similarities

            if scores:
                # Pair and sort
                ranked = sorted(zip(scores, file_names, resume_texts), reverse=True, key=lambda x: x[0])
                results[algo] = [{"score": float(s), "file_name": f, "resume_text": r} for s, f, r in ranked]

        return {"results": results}

    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@app.post("/api/evaluate")
async def evaluate_algorithm_result(
    job_description: str = Form(...),
    algorithm: str = Form(...),
    resume_text: str = Form(...),
    score: float = Form(...)
):
    # Explain why a resume got a certain score from an algorithm
    try:
        explanation = explain_with_openai(algorithm, job_description, resume_text, score)
        return {"explanation": explanation}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@app.post("/api/ai-rank")
async def ai_rank_resumes(
    job_description: str = Form(...),
    files: List[UploadFile] = File(...)
):
    # Directly rank resumes using OpenAI
    try:
        df1 = extraction.extract_text(files)
        if df1.empty:
            raise HTTPException(status_code=400, detail="No readable text found in uploaded files.")
            
        file_names = df1['File Name'].tolist()
        resume_texts = df1['Resume Text'].tolist()
        
        ranking = rank_with_openai(job_description, file_names, resume_texts)
        return {"ranking": ranking}
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
