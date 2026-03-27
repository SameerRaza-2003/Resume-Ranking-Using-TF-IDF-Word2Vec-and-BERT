from openai import OpenAI
import os
from dotenv import load_dotenv
import re

load_dotenv()

def get_client():
    api_key = os.getenv("OPENAI_API_KEY")
    if not api_key or api_key == "sk-your-openai-api-key":
        raise ValueError("OpenAI API key is missing. Please add it to your .env file.")
    return OpenAI(api_key=api_key)

def explain_with_openai(algorithm_name, job_description, resume_text, score):
    client = get_client()
    # Truncate inputs to reduce token usage
    resume_text = resume_text[:3000]
    job_description = job_description[:1000]

    prompt = f"""
        You are an AI resume evaluator. Analyze the similarity between a job description and a resume.
        Only mark a resume as a "Good Fit" if it clearly matches key responsibilities, skills, and qualifications. 
        If partial or weak, label it as a "Bad Fit."
        
        Job Description: {job_description}
        Resume: {resume_text}
        Similarity Score: {score:.4f}
        Algorithm Used: {algorithm_name}
        
        In exactly 3-4 lines, explain why this resume is a Good Fit or Bad Fit. 
        Prefix your response with either 'Good Fit:' or 'Bad Fit:'.
    """

    response = client.chat.completions.create(
        model="gpt-4o-mini",
        messages=[
            {"role": "system", "content": "You are a strict and objective resume evaluator."},
            {"role": "user", "content": prompt}
        ],
        temperature=0.2,
        max_tokens=150
    )
    
    return response.choices[0].message.content.strip()

def rank_with_openai(job_description, file_names, resume_texts):
    client = get_client()
    prompt = (
        "You are an expert HR assistant and recruiter. "
        "Your job is to strictly evaluate and rank the provided resumes against the job description below. "
        "Be critical and objective — prioritize highly relevant resumes.\n\n"
        f"---\nJob Description:\n{job_description.strip()[:1500]}\n---\n\n"
        "Here are the resumes:\n\n"
    )

    for i, (name, resume) in enumerate(zip(file_names, resume_texts), 1):
        prompt += f"Resume {i} ({name}):\n{resume.strip()[:2000]}\n\n"

    prompt += (
        "Return the final result in the exact format below, with NO markdown formatting, NO bold syntax, just plain text:\n"
        "1. filename.pdf - Score: High - Strong and precise match\n"
        "2. filename2.docx - Score: Medium - Partial match\n"
        "3. filename3.txt - Score: Low - Does not meet criteria\n\n"
        "Only assign 'High' if it clearly demonstrates key skills.\n"
        "Assign 'Medium' if some relevant skills are present but important ones are missing.\n"
        "Assign 'Low' if lacking critical skills.\n"
        "Provide your ranking now:"
    )

    response = client.chat.completions.create(
        model="gpt-4o-mini",
        messages=[
            {"role": "system", "content": "You are a precise HR evaluator."},
            {"role": "user", "content": prompt}
        ],
        temperature=0.2,
        max_tokens=500
    )

    output_text = response.choices[0].message.content.strip()

    # Parse output
    pattern = r"(\d+)\.\s*(.*?)\s*-\s*Score:\s*(High|Medium|Low)\s*-\s*(.*)"
    matches = re.findall(pattern, output_text)

    parsed_data = []
    if matches:
        for rank, file_name, score, reason in matches:
            parsed_data.append({
                "Rank": int(rank),
                "File Name": file_name.strip(),
                "Score": score,
                "Reason": reason.strip(),
            })
    else:
        # Fallback if parsing fails
        parsed_data = [{"Rank": 1, "File Name": "Error Formatting Output", "Score": "Unknown", "Reason": output_text}]

    return parsed_data
