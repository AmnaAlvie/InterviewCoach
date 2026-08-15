from flask import Flask, request, jsonify
from flask_cors import CORS
from faster_whisper import WhisperModel
import os
import tempfile
import logging
import subprocess
from werkzeug.utils import secure_filename
from dotenv import load_dotenv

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
    try:
        print("🎤 Transcription request received")
        
        if 'audio' not in request.files:
            return jsonify({'error': 'No audio file provided'}), 400
        
        audio_file = request.files['audio']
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
            
            # Use ffmpeg to convert m4a/other formats to wav with better settings
            try:
                # More aggressive audio processing for better speech detection
                subprocess.run([
                    'ffmpeg', '-i', temp_file.name,
                    '-acodec', 'pcm_s16le',  # 16-bit PCM
                    '-ac', '1',              # Mono
                    '-ar', '16000',          # 16kHz sample rate (optimal for Whisper)
                    '-af', 'volume=2.0',     # Boost volume by 2x
                    '-y', wav_file.name
                ], check=True, capture_output=True, text=True)
                
                # Use the converted WAV file for transcription
                transcription_file = wav_file.name
                print(f"✅ Conversion successful with volume boost: {transcription_file}")
                
                # Check the converted file size
                file_size = os.path.getsize(transcription_file)
                print(f"📊 Converted file size: {file_size} bytes")
                
            except subprocess.CalledProcessError as e:
                print(f"❌ FFmpeg conversion failed: {e}")
                print(f"❌ FFmpeg stderr: {e.stderr if hasattr(e, 'stderr') else 'No stderr'}")
                # Fallback to original file
                transcription_file = temp_file.name
                print(f"⚠️ Using original file: {transcription_file}")
        else:
            transcription_file = temp_file.name
        
        # Transcribe using faster-whisper with very lenient settings for speech detection
        print(f"🎧 Processing audio file: {transcription_file}")
        
        segments, info = model.transcribe(
            transcription_file, 
            language=language,
            task='transcribe',
            beam_size=5,  # More thorough search
            best_of=5,    # More candidates
            temperature=0.3,  # More flexible
            compression_ratio_threshold=50.0,  # EXTREMELY lenient threshold
            log_prob_threshold=-50.0,  # EXTREMELY lenient threshold
            no_speech_threshold=0.01,  # ALMOST zero threshold
            condition_on_previous_text=False,  # Don't condition on previous text
            vad_filter=False  # Disable voice activity detection filtering
        )
        
        # Extract text from segments with detailed logging
        transcription_text = ""
        segment_count = 0
        total_duration = 0
        
        for segment in segments:
            segment_text = segment.text.strip()
            if segment_text:  # Only process non-empty segments
                transcription_text += segment_text + " "
                segment_count += 1
                total_duration += segment.end - segment.start
                print(f"📝 Segment {segment_count} [{segment.start:.1f}s-{segment.end:.1f}s]: '{segment_text}'")
        
        transcription_text = transcription_text.strip()
        
        print(f"� Transcription summary:")
        print(f"   - Total segments: {segment_count}")
        print(f"   - Total audio duration: {total_duration:.1f}s")
        print(f"   - Language detected: {info.language}")
        print(f"   - Language probability: {info.language_probability:.2f}")
        print(f"   - Final text length: {len(transcription_text)} characters")
        print(f"📝 Final result: '{transcription_text}'")
        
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
                'error': 'No speech detected in audio. Try speaking louder, closer to the microphone, and in a quieter environment.',
                'details': {
                    'language_detected': info.language,
                    'language_probability': info.language_probability,
                    'segments_found': segment_count,
                    'audio_duration': total_duration
                }
            }), 400
        
        return jsonify({
            'success': True,
            'text': transcription_text,
            'language_detected': info.language,
            'language_probability': info.language_probability
        })
        
    except Exception as e:
        print(f"❌ Transcription error: {str(e)}")
        return jsonify({
            'success': False,
            'error': f'Transcription failed: {str(e)}'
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