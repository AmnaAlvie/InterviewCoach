# Whisper Transcription Service

A lightweight Flask API service for audio transcription using OpenAI Whisper.

## Setup

1. **Install Python dependencies:**
```bash
pip install -r requirements.txt
```

2. **Run the service:**
```bash
python app.py
```

The service will start on `http://localhost:5000`

## API Endpoints

### Health Check
```
GET /health
```

### Transcribe Audio
```
POST /transcribe
Content-Type: multipart/form-data

Parameters:
- audio: Audio file (wav, mp3, m4a, etc.)
- language: Language code (default: 'en')
```

### Available Models
```
GET /models
```

## Usage with Interview Coach

The Node.js backend will forward audio files to this service for transcription.

## Model Information

- **tiny**: Fastest, ~39 MB, good for mobile apps
- **base**: Balanced, ~74 MB  
- **small**: Better accuracy, ~244 MB
- **medium**: High accuracy, ~769 MB
- **large**: Best accuracy, ~1550 MB

Current configuration uses `tiny` model for optimal performance.