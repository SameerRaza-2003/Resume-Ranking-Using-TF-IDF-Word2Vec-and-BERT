from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.metrics.pairwise import cosine_similarity

def apply_tfidf(resume_tokens_list, job_query_tokens):
    # Convert lists of tokens back to strings for TfidfVectorizer
    resume_texts = [" ".join(tokens) for tokens in resume_tokens_list]
    job_text = " ".join(job_query_tokens)

    # Combine all texts to fit the vectorizer
    all_texts = resume_texts + [job_text]

    vectorizer = TfidfVectorizer()
    tfidf_matrix = vectorizer.fit_transform(all_texts)

    # Job description is the last element
    job_vector = tfidf_matrix[-1]
    resume_vectors = tfidf_matrix[:-1]

    # Calculate cosine similarity between job vector and each resume vector
    similarities = cosine_similarity(resume_vectors, job_vector).flatten()
    
    return similarities.tolist()
