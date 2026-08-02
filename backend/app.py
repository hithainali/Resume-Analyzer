import os
import fitz
from google import genai
from dotenv import load_dotenv
from flask import Flask, request, jsonify
from flask_cors import CORS
import json

load_dotenv()
client = genai.Client(api_key=os.getenv("GEMINI_API_KEY"))

app = Flask(__name__)
CORS(app)

def extract_text_from_pdf(path):
    doc = fitz.open(path)
    text = ""
    for page in doc:
        text += page.get_text()
    return text


def extract_text_from_docx(path):
    try:
        from docx import Document
    except ImportError as exc:
        raise RuntimeError("python-docx is required to read DOCX files") from exc

    doc = Document(path)
    return "\n".join(paragraph.text for paragraph in doc.paragraphs if paragraph.text)

@app.route("/")
def home():
    return "Resume Analyzer Backend Running!"

@app.route("/analyze", methods=["POST"])
def analyze_resume():
    if "resume" not in request.files:
        return jsonify({"error": "No resume file uploaded."}), 400

    resume = request.files["resume"]
    filename = resume.filename or "resume"
    os.makedirs("uploads", exist_ok=True)
    upload_path = os.path.join("uploads", filename)
    resume.save(upload_path)

    file_ext = os.path.splitext(filename)[1].lower()
    try:
        if file_ext == ".pdf":
            text = extract_text_from_pdf(upload_path)
        elif file_ext == ".docx":
            text = extract_text_from_docx(upload_path)
        else:
            return jsonify({"error": "Unsupported file type. Please upload a PDF or DOCX resume."}), 400
    except Exception as err:
        return jsonify({"error": f"Failed to read resume file: {err}"}), 400

    if not text.strip():
        return jsonify({"error": "Unable to extract text from the resume. Please upload a valid PDF or DOCX file."}), 400

    prompt = f"""
    You are an expert ATS resume reviewer.
    Analyze the following below and provide:

    1. ATS Score (0-100)
    2. Technical Skills
    3. Suggestions for improvement of resume

    Return ONLY valid JSON in this exact format:
    {{
        "score": 85,
        "skills": ["Python", "React"],
        "suggestions": ["Improve your professional summary", "Include relevant certifications", "Don't include unnecessary skills"]
    }}

    Resume:
    {text}
    """

    try:
        response = client.models.generate_content(
            model="gemini-3.5-flash",
            contents=prompt,
        )
        analysis = json.loads(response.text)
        return jsonify(analysis)
    except json.JSONDecodeError:
        return jsonify({"error": "Received invalid JSON from the AI model."}), 500
    except Exception as err:
        return jsonify({"error": f"Resume analysis failed: {err}"}), 500
if __name__ == "__main__":
    port = int(os.environ.get("PORT", 5000))
    app.run(host="0.0.0.0", port=port)