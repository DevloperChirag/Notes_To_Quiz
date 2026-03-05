import json
import google.generativeai as genai
from dotenv import load_dotenv
import os
import re

load_dotenv()
genai.configure(api_key=os.getenv("GEMINI_API_KEY"))

model = genai.GenerativeModel("gemini-3-flash-preview")

def extract_json(text: str):
    if not text:
        raise Exception("Empty AI response.")

    # Remove markdown blocks
    text = re.sub(r"```json|```", "", text)

    # Extract first JSON object
    match = re.search(r"\{.*\}", text, re.DOTALL)

    if not match:
        raise Exception(f"No JSON found in response:\n{text}")

    json_text = match.group(0)

    try:
        return json.loads(json_text)
    except json.JSONDecodeError as e:
        raise Exception(f"JSON parsing failed:\n{json_text}\nError: {e}")

def generate_quiz(notes: str, number_of_questions: int):

    cleaned = clean_text(notes)

    chunks = chunk_text(cleaned)

    ai_output = generate_from_ai(chunks[0], number_of_questions)
    print("AI RAW OUTPUT:\n", ai_output)
    try:
        parsed = extract_json(ai_output)
    except:
        raise Exception("AI did not return valid JSON.")

    if "questions" not in parsed or "answer_key" not in parsed:
        raise Exception("Invalid quiz format returned by AI.")

    return {
        "questions": parsed["questions"],
        "answer_key": parsed["answer_key"]
    }
# def generate_quiz(notes: str, number_of_questions: int):

#     cleaned = clean_text(notes)
#     chunks = chunk_text(cleaned)

#     ai_output = generate_from_ai(chunks[0], number_of_questions)

#     print("AI RAW OUTPUT:\n", ai_output)

#     parsed = json.loads(ai_output)

#     return {
#         "questions": parsed["questions"],
#         "answer_key": parsed["answer_key"]
#     }


def clean_text(text: str) -> str:
    text = text.replace("\n", " ")
    text = " ".join(text.split())
    return text

def chunk_text(text: str, chunk_size: int = 1500):
    chunks = []
    for i in range(0, len(text), chunk_size):
        chunks.append(text[i:i + chunk_size])
    return chunks

def generate_from_ai(text_chunk: str, number_of_questions: int):
    prompt = f"""
You are a university-level subject matter expert and professional exam paper setter.

Your task is NOT to simply create questions from sentences.
Your task is to deeply analyze the study material and generate academically meaningful assessment questions.

STRICT INSTRUCTIONS:

1. First identify the core subject topics and key concepts from the material.
2. Ignore all irrelevant or low-value information such as:
   - Author names
   - Publishing information
   - Formatting content
   - Introductory filler text
   - Repeated definitions
   - Generic explanations
3. Focus ONLY on:
   - Core theories
   - Important definitions
   - Mechanisms
   - Relationships between concepts
   - Comparisons
   - Practical applications
   - Cause-effect reasoning
   - Conceptual understanding

QUESTION QUALITY REQUIREMENTS:
- Questions must test understanding, not memorization.
- Avoid trivial fact-based recall unless conceptually critical.
- Avoid shallow or surface-level questions.
- Every question must be meaningful and academically relevant.
- Questions should reflect what a professor would realistically ask in an exam.

DIFFICULTY GUIDELINES:
- Easy → Fundamental conceptual understanding
- Medium → Conceptual reasoning or explanation
- Hard → Application, comparison, analysis, or scenario-based reasoning

Generate at least {number_of_questions} high-quality questions.
Maintain a balanced mix of MCQ and Short Answer.

Each question must include:
- id
- type (MCQ or Short Answer)
- difficulty (Easy/Medium/Hard)
- topic (derived from actual subject concept)
- question
- options (only for MCQ)

Return ONLY valid JSON in this format:

{{
  "questions": [...],
  "answer_key": [...]
}}

Study Material:
{text_chunk}
"""

    response = model.generate_content(prompt)

    return response.text





