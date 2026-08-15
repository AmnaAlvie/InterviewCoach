import React, { useEffect } from 'react';
import { StyleSheet, Text, TouchableOpacity, View, Image } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import { useAuth } from '@/contexts/AuthContext';

export default function WelcomeScreen() {
  const { isAuthenticated, isLoading } = useAuth();

  // If already authenticated, go to dashboard
  useEffect(() => {
    if (!isLoading && isAuthenticated) {
      router.replace('/home-selection');
    }
  }, [isAuthenticated, isLoading]);

  const handleGetStarted = () => {
    router.push('/intro');
  };

  // Show loading while checking auth state
  if (isLoading) {
    return (
      <LinearGradient
        colors={['#51124aff', '#371a54ff', '#bb6fc3ff']}
        style={styles.container}
      >
        <SafeAreaView style={styles.safeArea}>
          <View style={styles.heroSection}>
            <Text style={styles.title}>Loading...</Text>
          </View>
        </SafeAreaView>
      </LinearGradient>
    );
  }

  return (
    <LinearGradient
      colors={['#51124aff', '#371a54ff', '#bb6fc3ff']}
      style={styles.container}
    >
      <SafeAreaView style={styles.safeArea}>
        {/* Robot Mascot */}
        <View style={styles.heroSection}>
          <View style={styles.robotContainer}>
            <Image 
              source={require('../assets/images/robot.png')} 
              style={styles.robotImage}
              resizeMode="contain"
            />
          </View>
          <Text style={styles.title}>AI Interview Coach</Text>
          <Text style={styles.subtitle}>
            Your personal AI coach to help you ace any interview with confidence
          </Text>
        </View>

        {/* Get Started Button */}
        <View style={styles.buttonContainer}>
          <TouchableOpacity style={styles.getStartedButton} onPress={handleGetStarted}>
            <LinearGradient
              colors={['#667eea', '#38224eff']}
              style={styles.buttonGradient}
            >
              <Text style={styles.buttonText}>Get Started</Text>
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
    paddingHorizontal: 20,
  },
  heroSection: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  robotContainer: {
    width: 360,
    height: 360,
    borderRadius: 100,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 40,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 10,
    },
    shadowOpacity: 0.3,
    shadowRadius: 20,
    elevation: 10,
  },
  robotImage: {
    width: 300,
    height: 300,
  },
  title: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#FFFFFF',
    textAlign: 'center',
    marginBottom: 30,
    textShadowColor: 'rgba(0, 0, 0, 0.3)',
    textShadowOffset: {
      width: 0,
      height: 2,
    },
    textShadowRadius: 4,
  },
  subtitle: {
    fontSize: 19,
    color: 'rgba(255, 255, 255, 0.9)',
    textAlign: 'center',
    lineHeight: 26,
    paddingHorizontal: 30,
  },
  buttonContainer: {
    paddingVertical: 40,
    paddingHorizontal: 20,
    marginBottom: 100,
  },
  getStartedButton: {
    borderRadius: 25,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
  buttonGradient: {
    paddingVertical: 18,
    paddingHorizontal: 40,
    alignItems: 'center',
  },
  buttonText: {
    color: '#FFFFFF',
    fontSize: 20,
    fontWeight: 'bold',
    letterSpacing: 1,
  },
});