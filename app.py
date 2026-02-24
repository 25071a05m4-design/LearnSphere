from flask import Flask, render_template, request, jsonify, send_file
import os
import logging
import secrets
from dotenv import load_dotenv
from werkzeug.utils import secure_filename

from utils.genai_utils import call_genai
from utils.audio_utils import text_to_audio, delete_old_audio_files
from utils.code_executor import detect_dependencies, save_code_to_file
from utils.image_utils import generate_images, get_model_info

load_dotenv()

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

app = Flask(__name__)
app.secret_key = os.getenv('SECRET_KEY', secrets.token_hex(16))

UPLOAD_FOLDER = 'uploads'
app.config['UPLOAD_FOLDER'] = UPLOAD_FOLDER
app.config['MAX_CONTENT_LENGTH'] = 16 * 1024 * 1024

os.makedirs(UPLOAD_FOLDER, exist_ok=True)
os.makedirs('generated_audio', exist_ok=True)
os.makedirs('generated_code', exist_ok=True)

# Get API key from .env directly - no need from frontend
GROQ_API_KEY = os.getenv('GROQ_API_KEY', '')

# ─────────────────────────────────────────
# PAGE ROUTES
# ─────────────────────────────────────────

@app.route('/')
def index():
    return render_template('index.html')

@app.route('/text-explanation')
def text_explanation():
    return render_template('text_explanation.html')

@app.route('/code-generation')
def code_generation():
    return render_template('code_generation.html')

@app.route('/audio-learning')
def audio_learning():
    return render_template('audio_learning.html')

@app.route('/image-visualization')
def image_visualization():
    return render_template('image_visualization.html')

@app.route('/settings')
def settings():
    return render_template('settings.html')

@app.route('/about')
def about():
    return render_template('about.html')

# ─────────────────────────────────────────
# API ROUTES
# ─────────────────────────────────────────

@app.route('/api/generate-text', methods=['POST'])
def generate_text():
    try:
        data = request.get_json()
        topic = data.get('topic', '').strip()

        if not topic:
            return jsonify({'error': 'Topic is required'}), 400

        result = call_genai(GROQ_API_KEY, topic, data.get('length', 'Detailed'), "Text explanation")

        if result:
            briefing, _, _, _ = result
            return jsonify({'success': True, 'content': briefing})
        else:
            return jsonify({'error': 'Failed to generate. Please try again.'}), 500

    except Exception as e:
        logger.error(f"Error: {e}")
        return jsonify({'error': str(e)}), 500


@app.route('/api/generate-code', methods=['POST'])
def generate_code():
    try:
        data = request.get_json()
        topic = data.get('topic', '').strip()

        if not topic:
            return jsonify({'error': 'Topic is required'}), 400

        result = call_genai(GROQ_API_KEY, topic, data.get('length', 'Detailed'), "Code with explanation")

        if result:
            briefing, code_content, _, _ = result
            dependencies = detect_dependencies(code_content) if code_content else []
            code_filename = save_code_to_file(code_content, topic) if code_content else None

            return jsonify({
                'success': True,
                'explanation': briefing,
                'code': code_content,
                'dependencies': dependencies,
                'filename': code_filename
            })
        else:
            return jsonify({'error': 'Failed to generate. Please try again.'}), 500

    except Exception as e:
        logger.error(f"Error: {e}")
        return jsonify({'error': str(e)}), 500


@app.route('/api/generate-audio', methods=['POST'])
def generate_audio():
    try:
        data = request.get_json()
        topic = data.get('topic', '').strip()

        if not topic:
            return jsonify({'error': 'Topic is required'}), 400

        result = call_genai(GROQ_API_KEY, topic, data.get('length', 'Detailed'), "Audio")

        if result:
            briefing, _, audio_script, _ = result
            script_to_use = audio_script if audio_script else briefing
            audio_filename = text_to_audio(script_to_use, topic)
            delete_old_audio_files(max_age_hours=24)

            return jsonify({
                'success': True,
                'explanation': briefing,
                'script': script_to_use,
                'audio_filename': audio_filename
            })
        else:
            return jsonify({'error': 'Failed to generate. Please try again.'}), 500

    except Exception as e:
        logger.error(f"Error: {e}")
        return jsonify({'error': str(e)}), 500


@app.route('/api/generate-images', methods=['POST'])
def generate_images_api():
    try:
        data = request.get_json()
        topic = data.get('topic', '').strip()

        if not topic:
            return jsonify({'error': 'Topic is required'}), 400

        result = call_genai(GROQ_API_KEY, topic, data.get('length', 'Detailed'), "Image Explanation")

        if result:
            briefing, _, _, image_prompts = result
            image_urls = []
            if image_prompts:
                image_urls = generate_images(image_prompts, GROQ_API_KEY, '', 'placeholder')

            return jsonify({
                'success': True,
                'explanation': briefing,
                'images': image_urls,
                'prompts': image_prompts
            })
        else:
            return jsonify({'error': 'Failed to generate. Please try again.'}), 500

    except Exception as e:
        logger.error(f"Error: {e}")
        return jsonify({'error': str(e)}), 500


@app.route('/api/model-info', methods=['GET'])
def model_info():
    try:
        return jsonify(get_model_info())
    except Exception as e:
        return jsonify({'error': str(e)}), 500


@app.route('/api/download-code/<filename>')
def download_code(filename):
    try:
        filepath = os.path.join('generated_code', secure_filename(filename))
        if os.path.exists(filepath):
            return send_file(filepath, as_attachment=True)
        return jsonify({'error': 'File not found'}), 404
    except Exception as e:
        return jsonify({'error': str(e)}), 500


@app.route('/api/download-audio/<filename>')
def download_audio(filename):
    try:
        filepath = os.path.join('generated_audio', secure_filename(filename))
        if os.path.exists(filepath):
            return send_file(filepath, as_attachment=True)
        return jsonify({'error': 'File not found'}), 404
    except Exception as e:
        return jsonify({'error': str(e)}), 500


@app.route('/api/stream-audio/<filename>')
def stream_audio(filename):
    try:
        filepath = os.path.join('generated_audio', secure_filename(filename))
        if os.path.exists(filepath):
            return send_file(filepath, mimetype='audio/mpeg')
        return jsonify({'error': 'File not found'}), 404
    except Exception as e:
        return jsonify({'error': str(e)}), 500


@app.errorhandler(404)
def not_found(error):
    return render_template('404.html'), 404

@app.errorhandler(500)
def internal_error(error):
    return render_template('500.html'), 500


if __name__ == '__main__':
    app.run(debug=True, host='0.0.0.0', port=5000)