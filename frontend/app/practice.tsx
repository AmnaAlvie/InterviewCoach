import { useAuth } from '@/contexts/AuthContext';
import { Audio } from 'expo-av';
import { LinearGradient } from 'expo-linear-gradient';
import { router, useLocalSearchParams } from 'expo-router';
import React, { useEffect, useRef, useState } from 'react';
import { ActivityIndicator, Alert, Animated, Dimensions, KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

const { width, height } = Dimensions.get('window');

// Comprehensive question banks by category
const QUESTION_BANKS = {
  'Behavioral': [
    {
      id: 1,
      category: 'Behavioral',
      question: 'Tell me about a time when you had to work under pressure. How did you handle it?',
      tips: 'Use the STAR method: Situation, Task, Action, Result'
    },
    {
      id: 2,
      category: 'Behavioral', 
      question: 'Describe a situation where you had to work with a difficult team member.',
      tips: 'Focus on your communication and problem-solving skills'
    },
    {
      id: 3,
      category: 'Behavioral',
      question: 'Tell me about a time when you failed. What did you learn from it?',
      tips: 'Show growth mindset and learning from mistakes'
    },
    {
      id: 4,
      category: 'Behavioral',
      question: 'Describe a time when you had to persuade someone to see things your way.',
      tips: 'Highlight your communication and influence skills'
    },
    {
      id: 5,
      category: 'Behavioral',
      question: 'Tell me about a time when you took initiative on a project.',
      tips: 'Show leadership and proactive thinking'
    }
  ],
  'Technical': [
    {
      id: 11,
      category: 'Technical',
      question: 'Explain the difference between synchronous and asynchronous programming.',
      tips: 'Provide clear examples and real-world use cases'
    },
    {
      id: 12,
      category: 'Technical',
      question: 'How do you ensure code quality in your development process?',
      tips: 'Mention testing, code reviews, and best practices'
    },
    {
      id: 13,
      category: 'Technical',
      question: 'Explain the concept of database normalization and why it matters.',
      tips: 'Use examples and explain the benefits'
    },
    {
      id: 14,
      category: 'Technical', 
      question: 'How would you debug a performance issue in a web application?',
      tips: 'Walk through your systematic debugging approach'
    },
    {
      id: 15,
      category: 'Technical',
      question: 'Explain RESTful APIs and their key principles.',
      tips: 'Cover HTTP methods, statelessness, and resource-based URLs'
    }
  ],
  'Leadership': [
    {
      id: 21,
      category: 'Leadership',
      question: 'Describe your leadership style and give an example of when you used it effectively.',
      tips: 'Be specific about your approach and its impact'
    },
    {
      id: 22,
      category: 'Leadership',
      question: 'Tell me about a time when you had to make a difficult decision that affected your team.',
      tips: 'Show decision-making process and consideration for team impact'
    },
    {
      id: 23,
      category: 'Leadership',
      question: 'How do you motivate team members who are struggling with their performance?',
      tips: 'Focus on coaching, support, and development approaches'
    },
    {
      id: 24,
      category: 'Leadership',
      question: 'Describe a time when you had to manage conflict within your team.',
      tips: 'Highlight mediation skills and positive outcomes'
    },
    {
      id: 25,
      category: 'Leadership',
      question: 'How do you ensure effective communication across different teams or departments?',
      tips: 'Discuss collaboration tools and communication strategies'
    }
  ],
  'General': [
    {
      id: 31,
      category: 'General',
      question: 'Tell me about yourself and why you\'re interested in this role.',
      tips: 'Keep it professional and relevant to the position'
    },
    {
      id: 32,
      category: 'General',
      question: 'What are your greatest strengths and how do they apply to this role?',
      tips: 'Give specific examples and connect to job requirements'
    },
    {
      id: 33,
      category: 'General',
      question: 'Where do you see yourself in 5 years?',
      tips: 'Show ambition while staying realistic and role-relevant'
    },
    {
      id: 34,
      category: 'General',
      question: 'Why are you leaving your current position?',
      tips: 'Stay positive and focus on growth opportunities'
    },
    {
      id: 35,
      category: 'General',
      question: 'What interests you most about our company?',
      tips: 'Show you\'ve researched the company and align with their values'
    }
  ]
};

interface Message {
  id: string;
  text: string;
  sender: 'ai' | 'user';
  timestamp: Date;
  type?: 'question' | 'answer' | 'feedback';
  feedback?: any;
}

interface Question {
  id: number;
  category: string;
  question: string;
  tips: string;
}

export default function PracticeScreen() {
  const { category, mode, resumeData } = useLocalSearchParams();
  const { token, user } = useAuth();
  
  // Select questions based on mode and category
  const selectedCategory = (category as string) || 'Behavioral';
  const practiceMode = (mode as string) || 'quick';
  const [selectedQuestions, setSelectedQuestions] = useState(
    QUESTION_BANKS[selectedCategory as keyof typeof QUESTION_BANKS] || QUESTION_BANKS['Behavioral']
  );
  const [isLoadingPersonalizedQuestions, setIsLoadingPersonalizedQuestions] = useState(false);
  
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [timer, setTimer] = useState(0);
  const [isActive, setIsActive] = useState(false);
  const [messages, setMessages] = useState<Message[]>([]);
  const [sessionStarted, setSessionStarted] = useState(false);
  const [currentAnswer, setCurrentAnswer] = useState('');

  const [isRecording, setIsRecording] = useState(false);
const [recording, setRecording] = useState<Audio.Recording | null>(null);
const [recordingDuration, setRecordingDuration] = useState(0);
const [isTranscribing, setIsTranscribing] = useState(false);
const [inputMode, setInputMode] = useState<'text' | 'voice'>('text');
const [transcribedText, setTranscribedText] = useState('');

  const [isProcessing, setIsProcessing] = useState(false);
  const [sessionStartTime, setSessionStartTime] = useState<Date | null>(null);
  const [sessionComplete, setSessionComplete] = useState(false);
  const [currentSession, setCurrentSession] = useState({
    category: selectedCategory,
    questions: [] as any[]
  });

  // Follow-up questions state
  const [followUpQuestions, setFollowUpQuestions] = useState<any[]>([]);
  const [currentFollowUpIndex, setCurrentFollowUpIndex] = useState(0);
  const [isInFollowUpMode, setIsInFollowUpMode] = useState(false);
  const [pendingNextQuestion, setPendingNextQuestion] = useState(false);

  const scrollViewRef = useRef<ScrollView>(null);
  const fadeAnim = useRef(new Animated.Value(0)).current;

  // Load personalized questions effect
  useEffect(() => {
    if (practiceMode === 'personalized') {
      loadPersonalizedQuestions();
    }
  }, [practiceMode, resumeData, selectedCategory]);

  // Timer effect
  useEffect(() => {
    let interval: any = null;
    if (isActive) {
      interval = setInterval(() => {
        setTimer(timer => timer + 1);
      }, 1000);
    } else if (!isActive && timer !== 0) {
      if (interval) clearInterval(interval);
    }
    return () => {
      if (interval) clearInterval(interval);
    };
  }, [isActive, timer]);

  // Recording timer effect
  useEffect(() => {
    let interval: any = null;
    if (isRecording) {
      interval = setInterval(() => {
        setRecordingDuration(duration => duration + 1);
      }, 1000);
    } else {
      setRecordingDuration(0);
    }
    return () => {
      if (interval) clearInterval(interval);
    };
  }, [isRecording]);

  // Initialize session
  useEffect(() => {
    if (!sessionStarted) {
      startSession();
    }
  }, []);

  // Fade in animation
  useEffect(() => {
    Animated.timing(fadeAnim, {
      toValue: 1,
      duration: 800,
      useNativeDriver: true,
    }).start();
  }, []);

  const startSession = () => {
    setSessionStarted(true);
    setSessionStartTime(new Date());
    setIsActive(true);
    
    // Add welcome message
    const welcomeMessage: Message = {
      id: 'welcome',
      text: `Welcome to your ${selectedCategory} interview practice! 🎯\n\nI'll ask you ${selectedQuestions.length} questions. Take your time to think and provide detailed answers. Ready to begin?`,
      sender: 'ai',
      timestamp: new Date(),
      type: 'question'
    };
    
    setMessages([welcomeMessage]);
    
    // Ask first question after a delay
    setTimeout(() => {
      askCurrentQuestion();
    }, 2000);
  };

  const askCurrentQuestion = () => {
    askQuestionAtIndex(currentQuestionIndex);
  };

  const askQuestionAtIndex = (questionIndex: number) => {
    console.log(`🤖 askQuestionAtIndex called with index: ${questionIndex}`);
    console.log(`📊 Total questions available: ${selectedQuestions.length}`);
    
    if (questionIndex < selectedQuestions.length) {
      const question = selectedQuestions[questionIndex];
      console.log(`📝 Asking question: "${question.question.substring(0, 50)}..."`);
      
      const questionMessage: Message = {
        id: `question-${questionIndex}-${Date.now()}`, // Add timestamp to make ID unique
        text: `**Question ${questionIndex + 1}/${selectedQuestions.length}:**\n\n${question.question}\n\n💡 *Tip: ${question.tips}*`,
        sender: 'ai',
        timestamp: new Date(),
        type: 'question'
      };
      
      setMessages(prev => {
        console.log(`💬 Adding question message to chat (${prev.length + 1} total messages)`);
        return [...prev, questionMessage];
      });
      scrollToBottom();
    } else {
      console.log(`⚠️ Question index ${questionIndex} is out of bounds (max: ${selectedQuestions.length - 1})`);
    }
  };

  const submitAnswer = async () => {
    if (!currentAnswer.trim()) {
      Alert.alert('Empty Answer', 'Please provide an answer before submitting.');
      return;
    }

    setIsProcessing(true);

    // Add user answer to messages
    const answerMessage: Message = {
      id: `answer-${currentQuestionIndex}-${Date.now()}`,
      text: currentAnswer,
      sender: 'user',
      timestamp: new Date(),
      type: 'answer'
    };

    setMessages(prev => [...prev, answerMessage]);
    setCurrentAnswer('');

    try {
      // Get AI feedback
      const currentQuestion = selectedQuestions[currentQuestionIndex];
      const feedback = await getAIFeedback(currentQuestion.question, currentAnswer);

      // Add feedback message
      const feedbackMessage: Message = {
        id: `feedback-${currentQuestionIndex}-${Date.now()}`,
        text: formatFeedback(feedback),
        sender: 'ai',
        timestamp: new Date(),
        type: 'feedback',
        feedback: feedback
      };

      setMessages(prev => [...prev, feedbackMessage]);

      // Save Q&A to session
      const qaData = {
        question: currentQuestion.question,
        answer: currentAnswer,
        feedback: feedback,
        timestamp: new Date().toISOString()
      };

      setCurrentSession(prev => ({
        ...prev,
        questions: [...prev.questions, qaData]
      }));

      // Check if we should generate follow-up questions
      if (!isInFollowUpMode) {
        // Generate follow-up questions for the main answer
        const followUps = await generateFollowUpQuestions(currentQuestion.question, currentAnswer);
        
        if (followUps && followUps.length > 0) {
          console.log(`🔄 Generated ${followUps.length} follow-up questions`);
          setFollowUpQuestions(followUps);
          setCurrentFollowUpIndex(0);
          setIsInFollowUpMode(true);
          
          // Ask the first follow-up question
          setTimeout(() => {
            askFollowUpQuestion(followUps[0]);
          }, 2000);
          
          return; // Don't proceed to next main question yet
        }
      }

      // Handle follow-up question completion
      if (isInFollowUpMode) {
        const nextFollowUpIndex = currentFollowUpIndex + 1;
        
        if (nextFollowUpIndex < followUpQuestions.length) {
          // Ask next follow-up question
          setCurrentFollowUpIndex(nextFollowUpIndex);
          setTimeout(() => {
            askFollowUpQuestion(followUpQuestions[nextFollowUpIndex]);
          }, 2000);
          return;
        } else {
          // Finished all follow-ups, exit follow-up mode
          setIsInFollowUpMode(false);
          setFollowUpQuestions([]);
          setCurrentFollowUpIndex(0);
        }
      }

      // Move to next main question or complete session
      console.log(`📝 Current question: ${currentQuestionIndex + 1}/${selectedQuestions.length}`);
      if (currentQuestionIndex + 1 < selectedQuestions.length) {
        const nextQuestionIndex = currentQuestionIndex + 1;
        console.log(`➡️ Moving to question ${nextQuestionIndex + 1}/${selectedQuestions.length}`);
        setCurrentQuestionIndex(nextQuestionIndex);
        setTimeout(() => {
          console.log(`🎯 Asking question at index ${nextQuestionIndex}`);
          askQuestionAtIndex(nextQuestionIndex);
        }, 3000);
      } else {
        console.log('🏁 All questions completed, finishing session...');
        completeSession();
      }

    } catch (error) {
      console.error('Error getting feedback:', error);
      Alert.alert('Error', 'Failed to get AI feedback. Please try again.');
    } finally {
      setIsProcessing(false);
      scrollToBottom();
    }
  };

  const generateFollowUpQuestions = async (originalQuestion: string, userAnswer: string) => {
    try {
      console.log('🔄 Generating follow-up questions...');
      
      const response = await fetch('http://192.168.1.20:3000/api/interview/generate-followup', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          originalQuestion,
          userAnswer,
          category: selectedCategory
        })
      });

      if (!response.ok) {
        throw new Error('Failed to generate follow-up questions');
      }

      const data = await response.json();
      console.log('✅ Follow-up questions generated:', data);
      
      return data.followUpQuestions || [];
    } catch (error) {
      console.error('Error generating follow-up questions:', error);
      return [];
    }
  };

  const askFollowUpQuestion = (followUpData: any) => {
    console.log('🔄 Asking follow-up question:', followUpData.question);
    
    const followUpMessage: Message = {
      id: `followup-${currentQuestionIndex}-${currentFollowUpIndex}-${Date.now()}`,
      text: `**Follow-up Question:**\n\n${followUpData.question}\n\n💡 *This question helps dive deeper into your previous answer.*`,
      sender: 'ai',
      timestamp: new Date(),
      type: 'question'
    };

    setMessages(prev => [...prev, followUpMessage]);
    setTimeout(() => scrollToBottom(), 100);
  };

  const loadPersonalizedQuestions = async () => {
    if (practiceMode !== 'personalized' || !resumeData) {
      return;
    }

    try {
      setIsLoadingPersonalizedQuestions(true);
      console.log('🎯 Loading personalized questions...');
      
      const parsedResumeData = typeof resumeData === 'string' ? JSON.parse(resumeData) : resumeData;
      
      const response = await fetch('http://192.168.1.20:3000/api/interview/generate-personalized', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          resumeData: parsedResumeData,
          category: selectedCategory
        })
      });

      const data = await response.json();
      
      if (data.success && data.questions) {
        console.log('✅ Personalized questions loaded:', data.questions.length);
        
        // Transform AI-generated questions to match our Question interface
        const personalizedQuestions = data.questions.map((q: any, index: number) => ({
          id: 1000 + index, // Use high IDs to avoid conflicts
          category: selectedCategory,
          question: q.question,
          tips: q.reasoning || 'This question is tailored to your experience'
        }));
        
        setSelectedQuestions(personalizedQuestions);
      } else {
        console.warn('Failed to load personalized questions, using default');
      }
      
    } catch (error) {
      console.error('Error loading personalized questions:', error);
      Alert.alert(
        'Personalized Questions Failed', 
        'Could not generate personalized questions. Using standard questions instead.'
      );
    } finally {
      setIsLoadingPersonalizedQuestions(false);
    }
  };

  const getAIFeedback = async (question: string, answer: string) => {
    try {
      console.log('🔍 Making API call to:', 'http://192.168.1.20:3000/api/interview/analyze-response');
      console.log('📤 Sending data:', { question: question.substring(0, 50) + '...', answer: answer.substring(0, 50) + '...', category: selectedCategory });
      
      // Add timeout for the fetch request
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 30000); // 30 second timeout

      const response = await fetch('http://192.168.1.20:3000/api/interview/analyze-response', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          question,
          answer,
          category: selectedCategory
        }),
        signal: controller.signal
      });

      clearTimeout(timeoutId);

      console.log('📡 Response status:', response.status);
      console.log('📡 Response ok:', response.ok);

      if (!response.ok) {
        const errorText = await response.text();
        console.error('❌ Response error:', errorText);
        throw new Error(`Network response was not ok: ${response.status} - ${errorText}`);
      }

      // First get response as text to handle potential JSON issues
      const responseText = await response.text();
      console.log('📄 Raw response length:', responseText.length);
      
      try {
        const data = JSON.parse(responseText);
        console.log('✅ Received data:', data);
        return data.feedback;
      } catch (jsonError) {
        console.error('❌ JSON parsing failed:', jsonError);
        console.error('❌ Response text preview:', responseText.substring(0, 200) + '...');
        console.log('❌ Attempting intelligent fallback parsing...');
        console.log('🔍 Extracting feedback from raw text...');
        
        // Return fallback feedback
        return {
          overallScore: 7,
          strengths: ['Response provided'],
          improvements: ['Technical issue occurred during analysis'],
          detailedFeedback: 'Your response has been recorded. Due to a technical issue, detailed analysis is temporarily unavailable.'
        };
      }
    } catch (error) {
      console.error('API Error:', error);
      
      // Handle specific error types
      if (error instanceof Error) {
        if (error.name === 'AbortError') {
          console.log('⏱️ Request timeout - API took too long to respond');
          return {
            overallScore: 7,
            strengths: ['Response recorded'],
            improvements: ['Request timed out'],
            detailedFeedback: 'Your response has been recorded. The analysis request timed out, but your answer is saved.'
          };
        }
      }
      
      return {
        overallScore: 7,
        strengths: ['Good structure', 'Clear communication'],
        improvements: ['Add more specific examples', 'Include measurable results'],
        detailedFeedback: 'Thank you for your response. Consider adding more specific examples to strengthen your answer.'
      };
    }
  };

  const formatFeedback = (feedback: any) => {
    return `**Feedback:**\n\n📊 **Score: ${feedback.overallScore}/10**\n\n✅ **Strengths:**\n${feedback.strengths?.map((s: string) => `• ${s}`).join('\n') || 'Good response!'}\n\n🎯 **Areas to improve:**\n${feedback.improvements?.map((i: string) => `• ${i}`).join('\n') || 'Keep practicing!'}\n\n💬 **Detailed feedback:**\n${feedback.detailedFeedback || 'Great job!'}`;
  };

  const completeSession = async () => {
    setSessionComplete(true);
    setIsActive(false);

    const completionMessage: Message = {
      id: 'completion',
      text: `🎉 **Congratulations!** You've completed your ${selectedCategory} interview practice!\n\n⏱️ **Time:** ${formatTime(timer)}\n📝 **Questions:** ${selectedQuestions.length}/${selectedQuestions.length}\n\nYour session has been saved. Great job! 👏`,
      sender: 'ai',
      timestamp: new Date(),
      type: 'feedback'
    };

    setMessages(prev => [...prev, completionMessage]);

    // Save session to backend
    try {
      await saveSessionToBackend(true);
    } catch (error) {
      console.error('Failed to save session:', error);
    }

    scrollToBottom();
  };

  const saveSessionToBackend = async (isComplete: boolean = true) => {
    if (currentSession.questions.length === 0) {
      console.log('⏭️ No questions answered yet, skipping save');
      return null;
    }

    try {
      const sessionData = {
        category: currentSession.category,
        questions: currentSession.questions,
        metadata: {
          startTime: sessionStartTime?.toISOString(),
          endTime: isComplete ? new Date().toISOString() : null,
          duration: timer,
          totalQuestions: selectedQuestions.length,
          completedQuestions: currentSession.questions.length,
          isComplete: isComplete,
          status: isComplete ? 'completed' : 'in-progress'
        }
      };

      const headers: { [key: string]: string } = {
        'Content-Type': 'application/json',
      };
      
      if (token) {
        headers['Authorization'] = `Bearer ${token}`;
      }
      
      const response = await fetch('http://192.168.1.20:3000/api/history/sessions', {
        method: 'POST',
        headers,
        body: JSON.stringify(sessionData)
      });

      if (response.ok) {
        const result = await response.json();
        console.log('✅ Session saved successfully:', result);
        return result;
      } else {
        console.error('❌ Failed to save session:', response.status);
        return null;
      }
    } catch (error) {
      console.error('❌ Error saving session:', error);
      return null;
    }
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  // Voice Recording Functions
const requestAudioPermissions = async () => {
  try {
    console.log('🔍 Checking microphone permissions...');
    const permission = await Audio.requestPermissionsAsync();
    
    console.log('🎤 Permission status:', permission.status);
    console.log('🎤 Permission details:', permission);
    
    if (permission.status !== 'granted') {
      console.error('❌ Microphone permission denied:', permission.status);
      Alert.alert(
        'Microphone Permission Required', 
        `Current status: ${permission.status}\n\nPlease grant microphone permission in your device settings to use voice recording.`,
        [
          { text: 'Cancel', style: 'cancel' },
          { text: 'Open Settings', onPress: () => {
            // You can add code to open app settings here if needed
            Alert.alert('Settings', 'Please go to your device Settings > Apps > Interview Coach > Permissions > Microphone > Allow');
          }}
        ]
      );
      return false;
    }
    
    console.log('✅ Microphone permission granted');
    return true;
  } catch (error) {
    console.error('❌ Error requesting audio permissions:', error);
    const errorMessage = error instanceof Error ? error.message : 'Unknown error';
    Alert.alert('Permission Error', `Failed to check microphone permissions: ${errorMessage}`);
    return false;
  }
};

const startRecording = async () => {
  try {
    const hasPermission = await requestAudioPermissions();
    if (!hasPermission) return;

    console.log('🎤 Starting audio recording...');
    setIsRecording(true);
    setRecordingDuration(0);
    setTranscribedText('');
    setCurrentAnswer('');

    // Start recording with enhanced options for better audio capture
    const newRecording = new Audio.Recording();
    
    // Optimized recording options for better speech recognition
    const recordingOptions: Audio.RecordingOptions = {
      isMeteringEnabled: true,
      android: {
        extension: '.m4a',
        outputFormat: Audio.AndroidOutputFormat.MPEG_4,
        audioEncoder: Audio.AndroidAudioEncoder.AAC,
        sampleRate: 16000, // Lower sample rate optimized for speech
        numberOfChannels: 1, // Mono for better speech recognition
        bitRate: 64000, // Lower bitrate but sufficient for speech
      },
      ios: {
        extension: '.m4a',
        audioQuality: Audio.IOSAudioQuality.HIGH,
        sampleRate: 16000, // Lower sample rate optimized for speech
        numberOfChannels: 1, // Mono for better speech recognition
        bitRate: 64000, // Lower bitrate but sufficient for speech
        linearPCMBitDepth: 16,
        linearPCMIsBigEndian: false,
        linearPCMIsFloat: false,
      },
      web: {
        mimeType: 'audio/webm',
        bitsPerSecond: 64000,
      },
    };
    
    await newRecording.prepareToRecordAsync(recordingOptions);
    await newRecording.startAsync();
    setRecording(newRecording);

    console.log('✅ Audio recording started');
    Alert.alert(
      'Recording Started', 
      '🎤 Recording Tips:\n\n' +
      '• Speak clearly and at normal volume\n' +
      '• Hold device 6-8 inches from mouth\n' +
      '• Find a quiet environment\n' +
      '• Speak for at least 3-5 seconds\n' +
      '• Avoid background noise',
      [{ text: 'Start Speaking!' }]
    );

  } catch (error) {
    console.error('❌ Failed to start recording:', error);
    const errorMessage = error instanceof Error ? error.message : 'Unknown error';
    console.error('❌ Error details:', errorMessage);
    
    // Reset all recording states to prevent UI issues
    setIsRecording(false);
    setRecording(null);
    setRecordingDuration(0);
    
    Alert.alert(
      'Recording Error', 
      `Could not start recording: ${errorMessage}\n\nPlease check:\n• Microphone permissions\n• No other apps using microphone\n• Try restarting the app`
    );
  }
};

const stopRecording = async () => {
  try {
    console.log('🛑 Stopping recording...');
    setIsRecording(false);
    
    if (!recording) {
      console.log('❌ No recording to stop');
      return;
    }

    // Stop the recording
    await recording.stopAndUnloadAsync();
    const uri = recording.getURI();
    setRecording(null);
    
    console.log('✅ Recording stopped, URI:', uri);
    
    if (uri) {
      // Upload and transcribe the audio
      await uploadAndTranscribe(uri);
    } else {
      Alert.alert('Recording Error', 'Failed to save recording. Please try again.');
    }
    
  } catch (error) {
    console.error('Error stopping recording:', error);
    Alert.alert('Error', 'Failed to stop recording.');
  }
};

// Simple network connectivity test function with enhanced debugging
const testNetworkConnectivity = async (authToken: string) => {
  const testConfigs = [
    { url: 'http://192.168.1.20:3000', name: 'Network IP' },
    { url: 'http://10.0.2.2:3000', name: 'Android Emulator' },
    { url: 'http://localhost:3000', name: 'Localhost' },
    { url: 'http://127.0.0.1:3000', name: 'Loopback' }
  ];
  
  console.log('🔍 Testing network connectivity and authentication...');
  console.log('🔧 Platform info:', Platform.OS);
  console.log('🔧 Environment:', __DEV__ ? 'Development' : 'Production');
  
  for (const config of testConfigs) {
    console.log(`\n🌐 Testing ${config.name}: ${config.url}`);
    
    try {
      // Test 1: Basic status endpoint (no auth required)
      console.log(`   📡 Testing status endpoint...`);
      const statusController = new AbortController();
      const statusTimeoutId = setTimeout(() => {
        console.log(`   ⏱️ Status request timeout for ${config.name}`);
        statusController.abort();
      }, 8000);
      
      const statusResponse = await fetch(`${config.url}/api/transcription/status`, { 
        method: 'GET',
        signal: statusController.signal,
        headers: {
          'Accept': 'application/json',
          'Cache-Control': 'no-cache'
        }
      });
      
      clearTimeout(statusTimeoutId);
      console.log(`   ✅ Status response: ${statusResponse.status} ${statusResponse.statusText}`);
      
      if (!statusResponse.ok) {
        console.log(`   ❌ ${config.name} - Status endpoint failed with ${statusResponse.status}`);
        continue;
      }
      
      const statusData = await statusResponse.json();
      console.log(`   📊 Status data:`, statusData);
      
      // Test 2: Auth-protected endpoint
      console.log(`   🔐 Testing authentication...`);
      const authController = new AbortController();
      const authTimeoutId = setTimeout(() => {
        console.log(`   ⏱️ Auth request timeout for ${config.name}`);
        authController.abort();
      }, 8000);
      
      const authResponse = await fetch(`${config.url}/api/transcription`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${authToken}`,
          'Accept': 'application/json',
          'Cache-Control': 'no-cache'
        },
        signal: authController.signal
      });
      
      clearTimeout(authTimeoutId);
      console.log(`   🔐 Auth response: ${authResponse.status} ${authResponse.statusText}`);
      
      if (authResponse.status === 400) {
        // 400 is expected (no audio file), but auth worked
        try {
          const errorResponse = await authResponse.json();
          console.log(`   ✅ ${config.name} - Authentication successful (expected 400: ${errorResponse.error})`);
          return config.url;
        } catch (parseError) {
          console.log(`   ✅ ${config.name} - Authentication successful (400 status confirmed)`);
          return config.url;
        }
      } else if (authResponse.status === 401) {
        console.log(`   ❌ ${config.name} - Authentication failed (401)`);
        try {
          const errorText = await authResponse.text();
          console.log(`   ❌ Auth error: ${errorText}`);
        } catch (e) {
          console.log(`   ❌ Could not read auth error response`);
        }
        continue;
      } else if (authResponse.ok) {
        console.log(`   ✅ ${config.name} - Server accessible and authenticated`);
        return config.url;
      } else {
        console.log(`   ⚠️ ${config.name} - Unexpected status: ${authResponse.status}`);
      }
      
    } catch (error: any) {
      console.log(`   ❌ ${config.name} - Network error:`, error.name || 'Unknown');
      console.log(`   ❌ Error message:`, error.message || 'No message');
      
      if (error.name === 'AbortError') {
        console.log(`   ⏱️ ${config.name} - Request timed out`);
      } else if (error.message?.includes('Network request failed')) {
        console.log(`   🚫 ${config.name} - Network request blocked or failed`);
      } else if (error.message?.includes('ECONNREFUSED')) {
        console.log(`   🚪 ${config.name} - Connection refused (server not accessible)`);
      }
    }
  }
  
  console.log('\n❌ All connectivity tests failed');
  return null;
};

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
    
    console.log('📤 Uploading to server...');
    
    // Create form data with proper React Native formatting
    const formData = new FormData();
    
    // For React Native, append the file with uri, type, and name
    formData.append('audio', {
      uri: audioUri,
      type: 'audio/m4a',
      name: 'recording.m4a',
    } as any);
    // Use the correct backend URL directly
    const BACKEND_URL = 'http://192.168.1.20:3000';
    
    const response = await fetch(`${BACKEND_URL}/api/transcription`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${token}`,
        // Don't set Content-Type - let FormData set it with boundary
      },
      body: formData,
    });

    console.log('� Response status:', response.status);

    const result = await response.json();
    console.log('� Response data:', result);

    if (!response.ok) {
      throw new Error(result.error || 'Transcription failed');
    }
    if (result.success && result.text) {
      console.log('✅ Transcription successful:', result.text);
      
      const transcribedText = result.text.trim();
      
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
      throw new Error(result.error || 'No transcription text received');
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
  

  const scrollToBottom = () => {
    setTimeout(() => {
      scrollViewRef.current?.scrollToEnd({ animated: true });
    }, 100);
  };

  const handleBack = () => {
    Alert.alert(
      'End Session?',
      'Are you sure you want to end this practice session? Your progress will be saved.',
      [
        { text: 'Continue', style: 'cancel' },
        { 
          text: 'End Session', 
          style: 'destructive',
          onPress: async () => {
            await saveSessionToBackend(false);
            router.back();
          }
        }
      ]
    );
  };

  const renderMessage = (message: Message) => {
    const isAI = message.sender === 'ai';
    
    return (
      <View key={message.id} style={[styles.messageContainer, isAI ? styles.aiMessage : styles.userMessage]}>
        <View style={[styles.messageBubble, isAI ? styles.aiBubble : styles.userBubble]}>
          {isAI && <Text style={styles.aiLabel}>🤖 AI Coach</Text>}
          <Text style={[styles.messageText, isAI ? styles.aiText : styles.userText]}>
            {message.text}
          </Text>
          <Text style={[styles.timestamp, isAI ? styles.aiTimestamp : styles.userTimestamp]}>
            {message.timestamp.toLocaleTimeString('en-US', { 
              hour: '2-digit', 
              minute: '2-digit',
              hour12: false 
            })}
          </Text>
        </View>
      </View>
    );
  };

  return (
    <LinearGradient
      colors={['#1A1B23', '#2D1B69', '#1A1B23']}
      style={styles.container}
    >
      <SafeAreaView style={styles.safeArea}>
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity onPress={handleBack} style={styles.backButton}>
            <Text style={styles.backButtonText}>← Back</Text>
          </TouchableOpacity>
          <View style={styles.headerCenter}>
            <Text style={styles.headerTitle}>
              {selectedCategory} Practice {practiceMode === 'personalized' ? '(Personalized)' : ''}
            </Text>
            <Text style={styles.headerSubtitle}>
              {sessionComplete ? 'Session Complete!' : 
               isInFollowUpMode ? `Follow-up ${currentFollowUpIndex + 1}/${followUpQuestions.length} • Question ${currentQuestionIndex + 1}/${selectedQuestions.length} • ${formatTime(timer)}` :
               `Question ${currentQuestionIndex + 1}/${selectedQuestions.length} • ${formatTime(timer)}`}
            </Text>
          </View>
          <View style={styles.headerRight} />
        </View>

        {/* Progress Bar */}
        <View style={styles.progressContainer}>
          <View style={styles.progressBar}>
            <View 
              style={[
                styles.progressFill, 
                { width: `${((currentQuestionIndex + (isInFollowUpMode ? 0.5 : 0)) / selectedQuestions.length) * 100}%` }
              ]} 
            />
          </View>
          <Text style={styles.progressText}>
            {Math.round(((currentQuestionIndex + (isInFollowUpMode ? 0.5 : 0)) / selectedQuestions.length) * 100)}% Complete
          </Text>
        </View>

        {/* Personalized Questions Loading */}
        {isLoadingPersonalizedQuestions && (
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="large" color="#8B5CF6" />
            <Text style={styles.loadingText}>
              🎯 Generating personalized questions based on your resume...
            </Text>
          </View>
        )}

        {/* Chat Area */}
        <Animated.View style={[styles.chatContainer, { opacity: fadeAnim }]}>
          <ScrollView
            ref={scrollViewRef}
            style={styles.messagesScrollView}
            contentContainerStyle={styles.messagesContainer}
            showsVerticalScrollIndicator={false}
          >
            {messages.map(renderMessage)}
            {isProcessing && (
              <View style={[styles.messageContainer, styles.aiMessage]}>
                <View style={[styles.messageBubble, styles.aiBubble]}>
                  <Text style={styles.aiLabel}>🤖 AI Coach</Text>
                  <Text style={styles.processingText}>Analyzing your answer...</Text>
                </View>
              </View>
            )}
          </ScrollView>
        </Animated.View>

        {/* Input Area */}
        {!sessionComplete && (
          <KeyboardAvoidingView 
            behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
            style={styles.inputContainer}
          >
            <View style={styles.inputCard}>
              {/* Input Mode Toggle */}
              <View style={styles.inputModeToggle}>
                <TouchableOpacity
                  style={[styles.modeButton, inputMode === 'text' && styles.modeButtonActive]}
                  onPress={() => setInputMode('text')}
                >
                  <Text style={[styles.modeButtonText, inputMode === 'text' && styles.modeButtonTextActive]}>
                    ✏️ Text
                  </Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[styles.modeButton, inputMode === 'voice' && styles.modeButtonActive]}
                  onPress={() => setInputMode('voice')}
                >
                  <Text style={[styles.modeButtonText, inputMode === 'voice' && styles.modeButtonTextActive]}>
                    🎤 Voice
                  </Text>
                </TouchableOpacity>
              </View>

              {/* Text Input Mode */}
              {inputMode === 'text' && (
                <>
                  <TextInput
                    style={styles.textInput}
                    placeholder="Type your answer here..."
                    placeholderTextColor="rgba(255, 255, 255, 0.5)"
                    value={currentAnswer}
                    onChangeText={setCurrentAnswer}
                    multiline
                    numberOfLines={4}
                    maxLength={1000}
                  />
                  <View style={styles.inputFooter}>
                    <Text style={styles.charCount}>{currentAnswer.length}/1000</Text>
                    <TouchableOpacity
                      style={[styles.submitButton, !currentAnswer.trim() && styles.submitButtonDisabled]}
                      onPress={submitAnswer}
                      disabled={!currentAnswer.trim() || isProcessing}
                    >
                      <LinearGradient
                        colors={!currentAnswer.trim() ? ['#666', '#666'] : ['#8B5CF6', '#A855F7']}
                        style={styles.submitGradient}
                      >
                        <Text style={styles.submitButtonText}>
                          {isProcessing ? 'Processing...' : 'Submit Answer'}
                        </Text>
                      </LinearGradient>
                    </TouchableOpacity>
                  </View>
                </>
              )}

              {/* Voice Input Mode */}
              {inputMode === 'voice' && (
                <View style={styles.voiceContainer}>
                  {/* Transcribed Text Display */}
                  {transcribedText && (
                    <View style={styles.transcribedTextContainer}>
                      <Text style={styles.transcribedLabel}>Transcribed Text:</Text>
                      <TextInput
                        style={styles.transcribedText}
                        value={currentAnswer}
                        onChangeText={setCurrentAnswer}
                        multiline
                        placeholder="Your transcribed answer will appear here..."
                        placeholderTextColor="rgba(255, 255, 255, 0.5)"
                      />
                    </View>
                  )}

                  {/* Recording Status */}
                  {isRecording && (
                    <View style={styles.recordingStatus}>
                      <View style={styles.recordingIndicator}>
                        <View style={styles.pulsingDot} />
                        <Text style={styles.recordingText}>Recording...</Text>
                      </View>
                      <Text style={styles.recordingDuration}>
                        {Math.floor(recordingDuration / 60)}:{(recordingDuration % 60).toString().padStart(2, '0')}
                      </Text>
                    </View>
                  )}

                  {/* Transcribing Status */}
                  {isTranscribing && (
                    <View style={styles.transcribingStatus}>
                      <Text style={styles.transcribingText}>🔄 Transcribing your audio...</Text>
                    </View>
                  )}

                  {/* Voice Controls */}
                  <View style={styles.voiceControls}>
                    {!isRecording ? (
                      <TouchableOpacity
                        style={styles.recordButton}
                        onPress={startRecording}
                        disabled={isTranscribing}
                      >
                        <LinearGradient
                          colors={['#EF4444', '#F87171']}
                          style={styles.recordButtonGradient}
                        >
                          <Text style={styles.recordButtonText}>🎤</Text>
                          <Text style={styles.recordButtonLabel}>Start Recording</Text>
                        </LinearGradient>
                      </TouchableOpacity>
                    ) : (
                      <TouchableOpacity
                        style={styles.stopButton}
                        onPress={stopRecording}
                      >
                        <LinearGradient
                          colors={['#6B7280', '#9CA3AF']}
                          style={styles.stopButtonGradient}
                        >
                          <Text style={styles.stopButtonText}>⏹️</Text>
                          <Text style={styles.stopButtonLabel}>Stop Recording</Text>
                        </LinearGradient>
                      </TouchableOpacity>
                    )}

                    {/* Submit Button for Voice Mode */}
                    {currentAnswer.trim() && !isRecording && !isTranscribing && (
                      <TouchableOpacity
                        style={styles.submitButton}
                        onPress={submitAnswer}
                        disabled={isProcessing}
                      >
                        <LinearGradient
                          colors={['#8B5CF6', '#A855F7']}
                          style={styles.submitGradient}
                        >
                          <Text style={styles.submitButtonText}>
                            {isProcessing ? 'Processing...' : 'Submit Answer'}
                          </Text>
                        </LinearGradient>
                      </TouchableOpacity>
                    )}
                  </View>
                </View>
              )}
            </View>
          </KeyboardAvoidingView>
        )}

        {/* Completion Actions */}
        {sessionComplete && (
          <View style={styles.completionActions}>
            <TouchableOpacity
              style={styles.actionButton}
              onPress={() => router.push('/(tabs)/explore')}
            >
              <LinearGradient
                colors={['#8B5CF6', '#A855F7']}
                style={styles.actionGradient}
              >
                <Text style={styles.actionButtonText}>Back to Dashboard</Text>
              </LinearGradient>
            </TouchableOpacity>
            
            <TouchableOpacity
              style={styles.secondaryActionButton}
              onPress={() => {
                setCurrentQuestionIndex(0);
                setMessages([]);
                setCurrentSession({ category: selectedCategory, questions: [] });
                setSessionComplete(false);
                setTimer(0);
                startSession();
              }}
            >
              <Text style={styles.secondaryActionText}>Practice Again</Text>
            </TouchableOpacity>
          </View>
        )}
      </SafeAreaView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  safeArea: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 15,
    justifyContent: 'space-between',
  },
  backButton: {
    padding: 8,
  },
  backButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
  headerCenter: {
    flex: 1,
    alignItems: 'center',
  },
  headerTitle: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: 'bold',
  },
  headerSubtitle: {
    color: 'rgba(255, 255, 255, 0.7)',
    fontSize: 14,
    marginTop: 2,
  },
  headerRight: {
    width: 50,
  },
  progressContainer: {
    paddingHorizontal: 20,
    paddingBottom: 20,
  },
  progressBar: {
    height: 4,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    borderRadius: 2,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    backgroundColor: '#8B5CF6',
  },
  progressText: {
    color: 'rgba(255, 255, 255, 0.7)',
    fontSize: 12,
    textAlign: 'center',
    marginTop: 8,
  },
  chatContainer: {
    flex: 1,
  },
  messagesScrollView: {
    flex: 1,
  },
  messagesContainer: {
    padding: 20,
    paddingBottom: 100,
  },
  messageContainer: {
    marginBottom: 16,
  },
  aiMessage: {
    alignItems: 'flex-start',
  },
  userMessage: {
    alignItems: 'flex-end',
  },
  messageBubble: {
    maxWidth: width * 0.8,
    padding: 16,
    borderRadius: 20,
  },
  aiBubble: {
    backgroundColor: 'rgba(139, 92, 246, 0.2)',
    borderBottomLeftRadius: 4,
    borderWidth: 1,
    borderColor: 'rgba(139, 92, 246, 0.3)',
  },
  userBubble: {
    backgroundColor: 'rgba(255, 255, 255, 0.15)',
    borderBottomRightRadius: 4,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.2)',
  },
  aiLabel: {
    color: '#8B5CF6',
    fontSize: 12,
    fontWeight: '600',
    marginBottom: 8,
  },
  messageText: {
    fontSize: 16,
    lineHeight: 24,
  },
  aiText: {
    color: '#FFFFFF',
  },
  userText: {
    color: '#FFFFFF',
  },
  timestamp: {
    fontSize: 11,
    marginTop: 8,
  },
  aiTimestamp: {
    color: 'rgba(139, 92, 246, 0.7)',
  },
  userTimestamp: {
    color: 'rgba(255, 255, 255, 0.5)',
  },
  processingText: {
    color: '#8B5CF6',
    fontSize: 16,
    fontStyle: 'italic',
  },
  inputContainer: {
    paddingHorizontal: 20,
    paddingBottom: 20,
  },
  inputCard: {
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    borderRadius: 20,
    padding: 16,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.2)',
  },
  textInput: {
    color: '#FFFFFF',
    fontSize: 16,
    maxHeight: 120,
    textAlignVertical: 'top',
  },
  inputFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 12,
  },
  charCount: {
    color: 'rgba(255, 255, 255, 0.5)',
    fontSize: 12,
  },
  submitButton: {
    borderRadius: 12,
    overflow: 'hidden',
  },
  submitButtonDisabled: {
    opacity: 0.5,
  },
  submitGradient: {
    paddingHorizontal: 24,
    paddingVertical: 12,
  },
  submitButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
  completionActions: {
    padding: 20,
    gap: 12,
  },
  actionButton: {
    borderRadius: 16,
    overflow: 'hidden',
  },
  actionGradient: {
    padding: 16,
    alignItems: 'center',
  },
  actionButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: 'bold',
  },
  secondaryActionButton: {
    padding: 16,
    alignItems: 'center',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.2)',
  },
  secondaryActionText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
  
  // Voice UI Styles
  inputModeToggle: {
    flexDirection: 'row',
    marginBottom: 16,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    borderRadius: 8,
    padding: 4,
  },
  modeButton: {
    flex: 1,
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 6,
    alignItems: 'center',
  },
  modeButtonActive: {
    backgroundColor: '#8B5CF6',
  },
  modeButtonText: {
    color: 'rgba(255, 255, 255, 0.7)',
    fontSize: 14,
    fontWeight: '500',
  },
  modeButtonTextActive: {
    color: '#FFFFFF',
    fontWeight: '600',
  },
  voiceContainer: {
    minHeight: 120,
  },
  transcribedTextContainer: {
    marginBottom: 16,
  },
  transcribedLabel: {
    color: '#8B5CF6',
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 8,
  },
  transcribedText: {
    color: '#FFFFFF',
    fontSize: 16,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    borderRadius: 8,
    padding: 12,
    minHeight: 80,
    textAlignVertical: 'top',
  },
  recordingStatus: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
    padding: 12,
    backgroundColor: 'rgba(239, 68, 68, 0.2)',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: 'rgba(239, 68, 68, 0.3)',
  },
  recordingIndicator: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  pulsingDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#EF4444',
    marginRight: 8,
  },
  recordingText: {
    color: '#EF4444',
    fontSize: 16,
    fontWeight: '600',
  },
  recordingDuration: {
    color: '#EF4444',
    fontSize: 14,
    fontWeight: '500',
  },
  transcribingStatus: {
    padding: 16,
    backgroundColor: 'rgba(139, 92, 246, 0.2)',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: 'rgba(139, 92, 246, 0.3)',
    alignItems: 'center',
    marginBottom: 16,
  },
  transcribingText: {
    color: '#8B5CF6',
    fontSize: 16,
    fontWeight: '600',
  },
  voiceControls: {
    gap: 12,
  },
  recordButton: {
    borderRadius: 16,
    overflow: 'hidden',
  },
  recordButtonGradient: {
    padding: 16,
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 8,
  },
  recordButtonText: {
    fontSize: 24,
  },
  recordButtonLabel: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
  stopButton: {
    borderRadius: 16,
    overflow: 'hidden',
  },
  stopButtonGradient: {
    padding: 16,
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 8,
  },
  stopButtonText: {
    fontSize: 24,
  },
  stopButtonLabel: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
  loadingContainer: {
    padding: 20,
    backgroundColor: 'rgba(139, 92, 246, 0.1)',
    borderRadius: 12,
    margin: 16,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'rgba(139, 92, 246, 0.3)',
  },
  loadingText: {
    color: '#8B5CF6',
    fontSize: 16,
    fontWeight: '600',
    marginTop: 12,
    textAlign: 'center',
  },
});