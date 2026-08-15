import React, { useEffect, useRef, useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Dimensions, Image, Animated } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';

const { width, height } = Dimensions.get('window');

export default function IntroScreen() {
  const [currentStep, setCurrentStep] = useState(0);
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(50)).current;

  const introSteps = [
    {
      title: "Welcome to Interview Coach! 🎯",
      content: "I'm your AI-powered interview companion! I'll help you practice and improve your interview skills with personalized feedback.",
      highlight: "Let me show you what I can do..."
    },
    {
      title: "Classic Practice Mode ⚡",
      content: "Jump right into practice with our curated question banks organized by category - Technical, Behavioral, and Leadership.",
      highlight: "Perfect for quick practice sessions!"
    },
    {
      title: "Personalized Practice Mode 🎨",
      content: "Upload your resume and I'll generate custom questions tailored specifically to your skills, experience, and background.",
      highlight: "Get questions that matter for YOUR career!"
    },
    {
      title: "AI-Powered Features 🤖",
      content: "Get instant feedback, follow-up questions, voice recording support, and detailed analysis to improve your answers.",
      highlight: "Ready to ace your next interview?"
    }
  ];

  useEffect(() => {
    // Animate in content
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 800,
        useNativeDriver: true,
      }),
      Animated.timing(slideAnim, {
        toValue: 0,
        duration: 800,
        useNativeDriver: true,
      }),
    ]).start();
  }, [currentStep]);

  const handleNext = () => {
    if (currentStep < introSteps.length - 1) {
      // Animate out
      Animated.parallel([
        Animated.timing(fadeAnim, {
          toValue: 0,
          duration: 300,
          useNativeDriver: true,
        }),
        Animated.timing(slideAnim, {
          toValue: -50,
          duration: 300,
          useNativeDriver: true,
        }),
      ]).start(() => {
        setCurrentStep(currentStep + 1);
        slideAnim.setValue(50);
        // Animate in new content
        Animated.parallel([
          Animated.timing(fadeAnim, {
            toValue: 1,
            duration: 800,
            useNativeDriver: true,
          }),
          Animated.timing(slideAnim, {
            toValue: 0,
            duration: 800,
            useNativeDriver: true,
          }),
        ]).start();
      });
    } else {
      // Go to auth/signup page
      router.replace('/auth');
    }
  };

  const handleSkip = () => {
    router.replace('/auth');
  };

  const currentIntro = introSteps[currentStep];

  return (
    <LinearGradient
      colors={['#1A1B23', '#2D1B69', '#1A1B23']}
      style={styles.container}
    >
      <SafeAreaView style={styles.safeArea}>
        {/* Skip Button */}
        <View style={styles.topBar}>
          <TouchableOpacity onPress={handleSkip} style={styles.skipButton}>
            <Text style={styles.skipText}>Skip</Text>
          </TouchableOpacity>
        </View>

        {/* Main Content */}
        <View style={styles.mainContent}>
          
          {/* Robot Character */}
          <View style={styles.robotContainer}>
            <Image 
              source={require('../assets/images/rob3.png')}
              style={styles.robotImage}
              resizeMode="contain"
            />
          </View>

          {/* Speech Bubble with Text Overlay */}
          <Animated.View 
            style={[
              styles.bubbleContainer,
              {
                opacity: fadeAnim,
                transform: [{ translateY: slideAnim }]
              }
            ]}
          >
            {/* Chat Bubble Background */}
            <View style={styles.bubbleWrapper}>
              <Image 
                source={require('../assets/images/bubble.png')}
                style={styles.bubbleImage}
                resizeMode="stretch"
              />
              
              {/* Text Overlay on Bubble */}
              <View style={styles.bubbleTextContainer}>
                <Text style={styles.bubbleTitle}>
                  {currentIntro.title}
                </Text>
                <Text style={styles.bubbleContent}>
                  {currentIntro.content}
                </Text>
                <Text style={styles.bubbleHighlight}>
                  {currentIntro.highlight}
                </Text>
              </View>
            </View>
          </Animated.View>

          {/* Progress Indicators */}
          <View style={styles.progressContainer}>
            {introSteps.map((_, index) => (
              <View
                key={index}
                style={[
                  styles.progressDot,
                  index === currentStep && styles.progressDotActive
                ]}
              />
            ))}
          </View>
        </View>

        {/* Bottom Actions */}
        <View style={styles.bottomActions}>
          <TouchableOpacity
            style={styles.nextButton}
            onPress={handleNext}
            activeOpacity={0.8}
          >
            <LinearGradient
              colors={['#8B5CF6', '#A855F7']}
              style={styles.nextButtonGradient}
            >
              <Text style={styles.nextButtonText}>
                {currentStep === introSteps.length - 1 ? "Let's Start!" : "Next"}
              </Text>
              <Ionicons 
                name={currentStep === introSteps.length - 1 ? "rocket" : "arrow-forward"} 
                size={20} 
                color="#FFFFFF" 
              />
            </LinearGradient>
          </TouchableOpacity>
        </View>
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
  topBar: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    paddingHorizontal: 20,
    paddingTop: 10,
  },
  skipButton: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    borderRadius: 20,
  },
  skipText: {
    color: '#9CA3AF',
    fontSize: 14,
    fontWeight: '500',
  },
  mainContent: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 20,
  },
  robotContainer: {
    marginBottom: 30,
  },
  robotImage: {
    width: 120,
    height: 120,
  },
  bubbleContainer: {
    width: width - 40,
    marginBottom: 40,
  },
  bubbleWrapper: {
    position: 'relative',
    alignItems: 'center',
  },
  bubbleImage: {
    width: width - 60,
    height: 200,
    tintColor: 'rgba(139, 92, 246, 0.9)', // Purple tint for the bubble
  },
  bubbleTextContainer: {
    position: 'absolute',
    top: 20,
    left: 30,
    right: 30,
    bottom: 40,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 20,
  },
  bubbleTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#FFFFFF',
    textAlign: 'center',
    marginBottom: 8,
  },
  bubbleContent: {
    fontSize: 14,
    color: '#E5E7EB',
    textAlign: 'center',
    lineHeight: 20,
    marginBottom: 8,
  },
  bubbleHighlight: {
    fontSize: 13,
    color: '#FCD34D',
    textAlign: 'center',
    fontWeight: '600',
    fontStyle: 'italic',
  },
  progressContainer: {
    flexDirection: 'row',
    gap: 8,
  },
  progressDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: 'rgba(255, 255, 255, 0.3)',
  },
  progressDotActive: {
    backgroundColor: '#8B5CF6',
  },
  bottomActions: {
    paddingHorizontal: 20,
    paddingBottom: 30,
  },
  nextButton: {
    borderRadius: 16,
    overflow: 'hidden',
  },
  nextButtonGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 16,
    paddingHorizontal: 32,
    gap: 8,
  },
  nextButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: 'bold',
  },
});