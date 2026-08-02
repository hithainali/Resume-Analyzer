#  AI Resume Analyzer

Live demo: https://resume-analyzer-frontend-zk6q.onrender.com

An AI-powered Resume Analyzer built with React, Flask, and Google Gemini API. It analyzes resumes, calculates an ATS score, extracts key skills, and provides AI-generated suggestions to improve the resume.


##  Features

-  Upload resumes in **PDF** and **DOCX** format
-  AI-powered resume analysis using **Google Gemini**
-  ATS compatibility score
-  Automatic skill extraction
-  Personalized resume improvement suggestions
-  Modern and responsive React interface
-  Real-time analysis workflow


##  Tech Stack

### Frontend
- React
- Vite
- CSS

### Backend
- Flask
- Python

### AI
- Google Gemini API

### Libraries
- PyMuPDF
- python-docx
- Flask-CORS


##  Screenshots

### Upload Page

![Upload Page](images/upload-page.png)

---

### Processing Page

![Processing Page](images/processing-page.png)

---

### Results Page

![Results Page](images/results-page.png)


##  Run Locally

### 1. Clone the repository

```bash
git clone https://github.com/hithainali/Resume-Analyzer.git
```

### 2. Frontend

```bash
cd frontend
npm install
npm run dev
```

### 3. Backend

```bash
cd backend
pip install -r requirements.txt
python app.py
```


##  Environment Variables

Create a `.env` file inside the backend folder.

```env
GEMINI_API_KEY=YOUR_API_KEY
```


##  Project Structure

```
Resume-Analyzer
│
├── frontend
│   ├── src
│   ├── public
│   └── package.json
│
├── backend
│   ├── app.py
│   ├── requirements.txt
│   └── uploads
│
├── images
└── README.md
```