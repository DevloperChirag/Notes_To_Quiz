import React, { useState } from "react";
import axios from "axios";

export default function App() {
  const [file, setFile] = useState(null);
  const [numberOfQuestions, setNumberOfQuestions] = useState(20);
  const [quiz, setQuiz] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [selectedAnswers, setSelectedAnswers] = useState({});
  const [showAnswers, setShowAnswers] = useState(false);
  const [score, setScore] = useState(null);

  const handleSubmit = async () => {
    if (!file) {
      setError("Please upload a PDF file.");
      return;
    }

    setError("");
    setQuiz(null);
    setSelectedAnswers({});
    setShowAnswers(false);
    setScore(null);
    setLoading(true);

    const formData = new FormData();
    formData.append("file", file);
    formData.append("number_of_questions", numberOfQuestions);

    try {
      const response = await axios.post(
        "https://notes-to-quiz-798t.onrender.com/generate-quiz-from-pdf",
        formData,
      );
      setQuiz(response.data);
    } catch (err) {
      setError(err.response?.data?.detail || "Something went wrong.");
    } finally {
      setLoading(false);
    }
  };

  const handleOptionSelect = (questionId, option) => {
    setSelectedAnswers({
      ...selectedAnswers,
      [questionId]: option,
    });
  };

  const checkAnswers = () => {
    let correct = 0;
    quiz.answer_key.forEach((a) => {
      if (selectedAnswers[a.id] === a.answer) correct++;
    });
    setScore(correct);
    setShowAnswers(true);
  };

  const getCorrectAnswer = (id) => {
    return quiz.answer_key.find((a) => a.id === id)?.answer;
  };

  return (
    <div className="min-h-screen bg-gray-50 text-gray-800">
      {/* Navbar */}
      <nav className="bg-white shadow-sm">
        <div className="max-w-6xl mx-auto px-6 py-4 flex justify-between items-center">
          <h1 className="text-xl font-bold text-blue-600">QuizGen AI</h1>
          <span className="text-sm text-gray-500">
            AI-powered Quiz Generator
          </span>
        </div>
      </nav>

      {/* Hero Section */}
      {!quiz && (
        <section className="py-20 px-6">
          <div className="max-w-4xl mx-auto text-center">
            <h2 className="text-4xl md:text-5xl font-bold mb-6">
              Turn Your Notes Into Smart Quizzes Instantly
            </h2>
            <p className="text-lg text-gray-600 mb-10">
              Upload your PDF notes and generate interactive quizzes with
              AI-powered question creation.
            </p>

            <div className="bg-white shadow-xl rounded-2xl p-8 max-w-2xl mx-auto">
              {/* Drag & Drop Area */}
              <div
                onDragOver={(e) => e.preventDefault()}
                onDrop={(e) => {
                  e.preventDefault();
                  const droppedFile = e.dataTransfer.files[0];
                  if (droppedFile && droppedFile.type === "application/pdf") {
                    setFile(droppedFile);
                    setError("");
                  } else {
                    setError("Only PDF files are allowed.");
                  }
                }}
                className="border-2 border-dashed border-blue-400 rounded-xl p-8 text-center cursor-pointer hover:bg-blue-50 transition"
                onClick={() => document.getElementById("fileInput").click()}
              >
                <input
                  id="fileInput"
                  type="file"
                  accept=".pdf"
                  hidden
                  onChange={(e) => {
                    const selectedFile = e.target.files[0];
                    if (
                      selectedFile &&
                      selectedFile.type === "application/pdf"
                    ) {
                      setFile(selectedFile);
                      setError("");
                    } else {
                      setError("Only PDF files are allowed.");
                    }
                  }}
                />

                <p className="text-lg font-medium text-gray-700">
                  Drag & Drop your PDF here
                </p>
                <p className="text-sm text-gray-500 mt-2">
                  or click to browse files
                </p>

                {file && (
                  <p className="mt-4 text-blue-600 font-medium">
                    Selected: {file.name}
                  </p>
                )}
              </div>

              {/* Warning */}
              <p className="text-sm text-red-500 mt-3 text-center">
                ⚠ Only PDF files are supported.
              </p>

              {/* Number Input */}
              <div className="mt-6">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Number of Questions
                </label>

                <p className="text-xs text-gray-500 mb-3">
                  Choose how many questions the AI should generate from your
                  uploaded notes. Minimum: 20 questions for balanced coverage.
                </p>

                <input
                  type="number"
                  min="20"
                  value={numberOfQuestions}
                  onChange={(e) => setNumberOfQuestions(e.target.value)}
                  className="w-full border border-gray-300 rounded-lg px-4 py-3 focus:ring-2 focus:ring-blue-500 focus:outline-none"
                  placeholder="Enter 20 or more"
                />
              </div>

              {/* Generate Button */}
              <button
                onClick={handleSubmit}
                disabled={loading}
                className="w-full mt-6 bg-blue-600 text-white py-3 rounded-xl font-semibold hover:bg-blue-700 transition"
              >
                {loading ? "Analyzing PDF..." : "Generate Quiz"}
              </button>

              {error && (
                <div className="mt-4 bg-red-100 text-red-700 p-3 rounded-lg">
                  {error}
                </div>
              )}
            </div>
          </div>
        </section>
      )}
{loading && (
  <div className="fixed inset-0 bg-black bg-opacity-40 flex items-center justify-center z-50">
    <div className="bg-white p-8 rounded-2xl shadow-xl text-center w-80">

      <div className="animate-spin rounded-full h-12 w-12 border-4 border-blue-500 border-t-transparent mx-auto mb-6"></div>

      <h3 className="text-lg font-semibold mb-2">
        Generating Your Quiz
      </h3>

      <p className="text-sm text-gray-600">
        Analyzing your PDF and creating intelligent questions...
      </p>

    </div>
  </div>
)}
      {/* Quiz Section */}
      {quiz && (
        <section className="max-w-5xl mx-auto px-6 py-16">
          <div className="mb-8 flex justify-between items-center">
            <h2 className="text-3xl font-bold">Your Quiz</h2>
            <button
              onClick={() => setQuiz(null)}
              className="text-sm bg-gray-200 px-4 py-2 rounded-lg"
            >
              Generate New
            </button>
          </div>

          <div className="space-y-8">
            {quiz.questions.map((q, index) => (
              <div key={q.id} className="bg-white shadow-md rounded-xl p-6">
                <p className="font-semibold text-lg mb-3">
                  {index + 1}. {q.question}
                </p>

                <p className="text-sm text-gray-500 mb-4">
                  {q.type} • {q.difficulty} • {q.topic}
                </p>

                {q.type === "MCQ" && (
                  <div className="space-y-3">
                    {q.options.map((opt, i) => {
                      const correctAnswer = getCorrectAnswer(q.id);
                      const isCorrect = showAnswers && opt === correctAnswer;
                      const isSelected = selectedAnswers[q.id] === opt;
                      const isWrong =
                        showAnswers && isSelected && opt !== correctAnswer;

                      return (
                        <label
                          key={i}
                          className={`flex items-center gap-3 p-3 rounded-lg border cursor-pointer transition
                            ${isCorrect ? "bg-green-100 border-green-400" : ""}
                            ${isWrong ? "bg-red-100 border-red-400" : ""}
                          `}
                        >
                          <input
                            type="radio"
                            name={`question-${index}`}
                            disabled={showAnswers}
                            onChange={() => handleOptionSelect(q.id, opt)}
                          />
                          {opt}
                        </label>
                      );
                    })}
                  </div>
                )}

                {q.type === "Short Answer" && showAnswers && (
                  <div className="mt-4 p-3 bg-blue-100 rounded-lg text-blue-800">
                    <strong>Answer:</strong> {getCorrectAnswer(q.id)}
                  </div>
                )}
              </div>
            ))}
          </div>

          {/* Action Buttons */}
          <div className="mt-12 flex gap-4">
            <button
              onClick={checkAnswers}
              className="bg-green-600 text-white px-6 py-3 rounded-lg hover:bg-green-700"
            >
              Check Answers
            </button>

            <button
              onClick={() => setShowAnswers(!showAnswers)}
              className="bg-gray-700 text-white px-6 py-3 rounded-lg hover:bg-gray-800"
            >
              {showAnswers ? "Hide Answers" : "Show Answers"}
            </button>
          </div>

          {score !== null && (
            <div className="mt-6 text-xl font-semibold">
              Score: {score} /{" "}
              {quiz.questions.filter((q) => q.type === "MCQ").length}
            </div>
          )}
        </section>
      )}
      {/* Benefits Section */}
      <section className="py-20 bg-white">
        <div className="max-w-6xl mx-auto px-6 text-center">
          <h2 className="text-3xl font-bold mb-12">Why Use QuizGen AI?</h2>

          <div className="grid md:grid-cols-3 gap-8">
            <div className="bg-gray-50 p-8 rounded-2xl shadow-sm">
              <div className="text-4xl mb-4">⚡</div>
              <h3 className="text-xl font-semibold mb-3">
                Instant Quiz Generation
              </h3>
              <p className="text-gray-600">
                Upload your notes and get structured quizzes in seconds powered
                by AI.
              </p>
            </div>

            <div className="bg-gray-50 p-8 rounded-2xl shadow-sm">
              <div className="text-4xl mb-4">🎯</div>
              <h3 className="text-xl font-semibold mb-3">
                Smart Difficulty Levels
              </h3>
              <p className="text-gray-600">
                Automatically generates Easy, Medium, and Hard questions for
                balanced assessment.
              </p>
            </div>

            <div className="bg-gray-50 p-8 rounded-2xl shadow-sm">
              <div className="text-4xl mb-4">📊</div>
              <h3 className="text-xl font-semibold mb-3">
                Interactive Testing
              </h3>
              <p className="text-gray-600">
                Take quizzes, validate answers, and track your score instantly.
              </p>
            </div>
          </div>
        </div>
      </section>
      {/* Footer */}
      <footer className="bg-gray-900 text-gray-300 py-10 mt-20">
        <div className="max-w-6xl mx-auto px-6 text-center">
          <h3 className="text-xl font-semibold text-white mb-4">QuizGen AI</h3>

          <p className="text-sm mb-4">
            AI-powered quiz generation from your study materials.
          </p>

          <p className="text-xs text-gray-500">
            © {new Date().getFullYear()} QuizGen AI. All rights reserved.
          </p>
        </div>
      </footer>
    </div>
  );
}
