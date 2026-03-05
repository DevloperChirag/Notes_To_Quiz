from fastapi import APIRouter, HTTPException, UploadFile, File, Form
from app.services.pdf_extractor import extract_text_from_pdf
from pydantic import BaseModel
from app.services.quiz_service import generate_quiz

router = APIRouter()

class QuizRequest(BaseModel):
    notes: str
    number_of_questions: int

@router.post("/generate-quiz-from-pdf")
async def create_quiz_from_pdf(
    file: UploadFile = File(...),
    number_of_questions: int = Form(...)
):

    if not file.filename.endswith(".pdf"):
        raise HTTPException(status_code=400, detail="Only PDF files allowed.")

    pdf_text = extract_text_from_pdf(file.file)

    if len(pdf_text.strip()) < 50:
        raise HTTPException(status_code=400, detail="PDF content too short.")

    quiz_result = generate_quiz(
        notes=pdf_text,
        number_of_questions=number_of_questions
    )

    return {
        "status": "success",
        "total_questions": len(quiz_result["questions"]),
        "questions": quiz_result["questions"],
        "answer_key": quiz_result["answer_key"]
    }