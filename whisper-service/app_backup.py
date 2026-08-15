from flask import Flask, request, jsonify
from flask_cors import CORS
from faster_whisper import WhisperModel
import os
import tempfile
import logging
from werkzeug.utils import secure_filename
from dotenv import load_dotenv
import subprocess

# Load environment variables
load_dotenv()

# Configure logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

app = Flask(__name__)
CORS(app)  # Enable CORS for React Native

# Configuration from environment
WHISPER_MODEL = os.getenv("WHISPER_MODEL", "tiny")
DEVICE = os.getenv("DEVICE", "cpu")
COMPUTE_TYPE = os.getenv("COMPUTE_TYPE", "int8")
HF_TOKEN = os.getenv("HUGGINGFACE_TOKEN")

# Global model variable (loaded once)
model = None

def load_whisper_model():
    """Load Whisper model once at startup"""
    global model
    try:
        logger.info(f"🔄 Loading Faster-Whisper {WHISPER_MODEL} model...")
        logger.info(f"📱 Device: {DEVICE}, Compute Type: {COMPUTE_TYPE}")
        
        # Configure model with optional token
        model_kwargs = {
            "device": DEVICE,
            "compute_type": COMPUTE_TYPE
        }
        
        if HF_TOKEN:
            logger.info("🔑 Using Hugging Face token for authentication")
            model_kwargs["use_auth_token"] = HF_TOKEN
        else:
            logger.info("🌐 Using public model access (no token)")
        
        model = WhisperModel(WHISPER_MODEL, **model_kwargs)
        logger.info("✅ Faster-Whisper model loaded successfully")
        return True
    except Exception as e:
        logger.error(f"❌ Failed to load Whisper model: {e}")
        return False

@app.route('/health', methods=['GET'])
def health_check():
    """Health check endpoint"""
    return jsonify({
        'status': 'healthy',
        'whisper_model': WHISPER_MODEL,
        'model_loaded': model is not None
    })

@app.route('/transcribe', methods=['POST'])
def transcribe_audio():
    """Transcribe audio file to text"""
    try:
        print("🎤 Transcription request received")
        
        # Check if model is loaded
        if model is None:
            return jsonify({'error': 'Whisper model not loaded'}), 500
        
        # Check if file is in request
        if 'audio' not in request.files:
            return jsonify({'error': 'No audio file provided'}), 400
        
        audio_file = request.files['audio']
        if audio_file.filename == '':
            return jsonify({'error': 'No file selected'}), 400
        
        # Get language parameter (default to English)
        language = request.form.get('language', 'en')
        
        print(f"📁 Audio file details:")
        print(f"   - Original name: {audio_file.filename}")
        print(f"   - Content type: {audio_file.content_type}")
        
        # Create temporary file with proper extension
        file_extension = '.m4a'  # Default to m4a since that's what we're recording
        if audio_file.filename:
            _, ext = os.path.splitext(audio_file.filename)
            if ext.lower() in ['.wav', '.mp3', '.m4a', '.aac']:
                file_extension = ext.lower()
        
        temp_file = tempfile.NamedTemporaryFile(delete=False, suffix=file_extension)
        audio_file.save(temp_file.name)
        
        print(f"💾 Saved to temporary file: {temp_file.name}")
        
        # Convert to WAV if needed (ffmpeg handles m4a conversion)
        if file_extension != '.wav':
            wav_file = tempfile.NamedTemporaryFile(delete=False, suffix='.wav')
            print(f"🔄 Converting {file_extension} to WAV...")
            
            # Use ffmpeg to convert m4a/other formats to wav
            import subprocess
            try:
                subprocess.run([
                    'ffmpeg', '-i', temp_file.name, 
                    '-acodec', 'pcm_s16le', '-ac', '1', '-ar', '16000',
                    '-y', wav_file.name
                ], check=True, capture_output=True)
                
                # Use the converted WAV file for transcription
                transcription_file = wav_file.name
                print(f"✅ Conversion successful: {transcription_file}")
            except subprocess.CalledProcessError as e:
                print(f"❌ FFmpeg conversion failed: {e}")
                # Fallback to original file
                transcription_file = temp_file.name
        else:
            transcription_file = temp_file.name
        
        try:
            # Check file size and duration
            import subprocess
            try:
                # Get audio info using ffprobe
                probe_cmd = [
                    'ffprobe', '-v', 'quiet', '-print_format', 'json', 
                    '-show_format', '-show_streams', temp_path
                ]
                probe_result = subprocess.run(probe_cmd, capture_output=True, text=True)
                if probe_result.returncode == 0:
                    import json
                    audio_info = json.loads(probe_result.stdout)
                    duration = float(audio_info['format'].get('duration', 0))
                    logger.info(f"📊 Audio duration: {duration:.2f} seconds")
                    
                    if duration < 0.5:
                        logger.warning(f"⚠️ Audio too short: {duration:.2f}s")
                        return jsonify({
                            'success': False,
                            'error': f'Audio too short ({duration:.2f}s). Please record for at least 1 second.'
                        })
            except Exception as probe_error:
                logger.warning(f"⚠️ Could not probe audio: {probe_error}")
            
        # Transcribe using faster-whisper
        segments, info = model.transcribe(transcription_file, language=language)
        
        # Extract text from segments
        transcription_text = ""
        for segment in segments:
            transcription_text += segment.text + " "
        
        transcription_text = transcription_text.strip()
        
        print(f"📝 Transcription result: '{transcription_text}'")
        print(f"� Language detected: {info.language}")
        print(f"� Language probability: {info.language_probability:.2f}")
        
        # Clean up temporary files
        try:
            os.unlink(temp_file.name)
            if 'wav_file' in locals():
                os.unlink(wav_file.name)
        except Exception as cleanup_error:
            print(f"⚠️ Cleanup warning: {cleanup_error}")
        
        if not transcription_text or len(transcription_text.strip()) == 0:
            return jsonify({
                'success': False,
                'error': 'No speech detected in audio. Please speak more clearly and loudly.',
                'details': {
                    'language_detected': info.language,
                    'language_probability': info.language_probability
                }
            }), 400
        
        return jsonify({
            'success': True,
            'text': transcription_text,
            'language_detected': info.language,
            'language_probability': info.language_probability
        })
            
            return jsonify({
                'success': True,
                'text': text,
                'language': info.language,
                'segments_count': segment_count,
                'model': WHISPER_MODEL,
                'language_probability': info.language_probability
            })
            
        except Exception as e:
            # Clean up temporary file on error
            if os.path.exists(temp_path):
                os.unlink(temp_path)
            raise e
            
    except Exception as e:
        logger.error(f"❌ Transcription error: {e}")
        return jsonify({
            'success': False,
            'error': str(e)
        }), 500

@app.route('/models', methods=['GET'])
def get_available_models():
    """Get list of available Whisper models"""
    models = ['tiny', 'base', 'small', 'medium', 'large']
    return jsonify({
        'available_models': models,
        'current_model': WHISPER_MODEL,
        'recommended': 'tiny (fastest, good for mobile)'
    })

if __name__ == '__main__':
    # Load Whisper model at startup
    if not load_whisper_model():
        logger.error("Failed to initialize Whisper service")
        exit(1)
    
    # Start Flask server
    logger.info("🚀 Starting Whisper transcription service...")
    logger.info("📡 Service will be available at: http://localhost:5000")
    logger.info("🎯 Endpoints:")
    logger.info("   GET  /health - Health check")
    logger.info("   POST /transcribe - Transcribe audio file")
    logger.info("   GET  /models - List available models")
    
    app.run(host='0.0.0.0', port=5000, debug=False)