// Simplified uploadAndTranscribe function for practice.tsx
// Replace the existing uploadAndTranscribe function with this simplified version

const uploadAndTranscribe = async (audioUri: string) => {
  try {
    setIsTranscribing(true);
    console.log('🎤 Starting transcription...');
    console.log('📁 Audio URI:', audioUri);

    // Check authentication token first
    if (!token) {
      console.error('❌ No auth token found');
      Alert.alert('Authentication Error', 'Please log in again to use voice transcription.');
      return;
    }
    console.log('✅ Auth token retrieved');

    // Get file info using FileSystem
    const fileInfo = await FileSystem.getInfoAsync(audioUri);
    console.log('📊 File info:', fileInfo);

    if (!fileInfo.exists) {
      throw new Error('Audio file does not exist');
    }

    console.log('📤 Uploading to server...');

    // Create form data with proper React Native formatting
    const formData = new FormData();
    
    // For React Native, append the file with uri, type, and name
    formData.append('audio', {
      uri: audioUri,
      type: 'audio/m4a',
      name: 'recording.m4a',
    } as any);

    // Use the correct backend URL
    const BACKEND_URL = 'http://192.168.1.20:3000';
    
    const response = await fetch(`${BACKEND_URL}/api/transcription`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${token}`,
        // Don't set Content-Type - let FormData set it with boundary
      },
      body: formData,
    });

    console.log('📥 Response status:', response.status);

    const data = await response.json();
    console.log('📝 Response data:', data);

    if (!response.ok) {
      throw new Error(data.error || 'Transcription failed');
    }

    if (data.success && data.text) {
      console.log('✅ Transcription successful:', data.text);
      
      const transcribedText = data.text.trim();
      
      if (transcribedText.length === 0) {
        Alert.alert(
          'No Speech Detected', 
          'We couldn\'t detect any speech in your recording. Please try speaking more clearly and loudly.',
          [
            { text: 'Try Again', onPress: () => setInputMode('voice') },
            { text: 'Type Instead', onPress: () => setInputMode('text') }
          ]
        );
        return;
      }
      
      setTranscribedText(transcribedText);
      setCurrentAnswer(transcribedText);
      
      Alert.alert(
        'Voice Transcribed!', 
        `"${transcribedText.substring(0, 100)}${transcribedText.length > 100 ? '...' : ''}"`,
        [{ text: 'Continue', onPress: () => {} }]
      );
      
    } else {
      throw new Error(data.error || 'No transcription text received');
    }

  } catch (error: any) {
    console.error('❌ Transcription error:', error);
    
    let errorMessage = 'Failed to transcribe audio. Please try again.';
    if (error.message?.includes('No speech detected')) {
      errorMessage = 'No speech detected in the recording. Please speak louder and more clearly.';
    } else if (error.message?.includes('Network request failed')) {
      errorMessage = 'Cannot connect to server. Please check your connection.';
    }
    
    Alert.alert('Transcription Failed', errorMessage);
  } finally {
    setIsTranscribing(false);
  }
};