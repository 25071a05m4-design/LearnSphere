# GyanGuru — AI Powered ML Learning Assistant

An AI-powered web application to learn Machine Learning through 
text, code, audio, and visual diagrams — powered by Google Gemini 2.0 Flash.

## Features
- Text Explanations — structured ML concept explanations
- Code Generation — working Python code with comments
- Audio Lessons — downloadable MP3 narrations
- Image Visualization — AI-generated educational diagrams

## Tech Stack
- Flask, Python
- Google Gemini 2.0 Flash API
- gTTS (Google Text-to-Speech)
- HTML5, CSS3, Vanilla JavaScript

## Setup

### 1. Clone the repo
git clone https://github.com/yourusername/gyanguru.git
cd gyanguru

### 2. Create virtual environment
python -m venv venv
venv\Scripts\activate        # Windows
source venv/bin/activate     # Mac/Linux

### 3. Install dependencies
pip install -r requirements.txt

### 4. Configure environment
cp .env.example .env
# Add your Gemini API key inside .env

### 5. Run
python app.py

Open http://localhost:5000

## Get a Free Gemini API Key
Visit https://aistudio.google.com/app/apikey

## Note
API keys are stored in browser localStorage — never sent to any server.