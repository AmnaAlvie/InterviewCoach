import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Dimensions } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';

const { width } = Dimensions.get('window');

export default function PracticeModeScreen() {
  const handleQuickPractice = () => {
    // Navigate to existing category selection
    router.push('/categories');
  };

  const handlePersonalizedPractice = () => {
    // Navigate to resume upload screen
    router.push('/resume-upload');
  };

  return (
    <SafeAreaView style={styles.container}>
      <LinearGradient
        colors={['#667eea', '#764ba2']}
        style={styles.gradient}
      >
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity 
            style={styles.backButton} 
            onPress={() => router.back()}
          >
            <Ionicons name="arrow-back" size={24} color="white" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Practice Mode</Text>
          <View style={styles.placeholder} />
        </View>

        {/* Content */}
        <View style={styles.content}>
          <View style={styles.titleContainer}>
            <Text style={styles.title}>Choose Your Practice Style</Text>
            <Text style={styles.subtitle}>
              Select the practice mode that best fits your preparation needs
            </Text>
          </View>

          {/* Quick Practice Mode */}
          <TouchableOpacity 
            style={styles.modeCard}
            onPress={handleQuickPractice}
          >
            <LinearGradient
              colors={['#4F46E5', '#7C3AED']}
              style={styles.modeGradient}
            >
              <View style={styles.modeHeader}>
                <View style={styles.modeIcon}>
                  <Ionicons name="flash" size={32} color="white" />
                </View>
                <View style={styles.modeInfo}>
                  <Text style={styles.modeTitle}>Quick Practice</Text>
                  <Text style={styles.modeTagline}>Ready to go</Text>
                </View>
              </View>
              
              <Text style={styles.modeDescription}>
                Practice with our curated set of 5 essential questions per category. 
                Perfect for quick preparation sessions.
              </Text>
              
              <View style={styles.modeFeatures}>
                <View style={styles.feature}>
                  <Ionicons name="checkmark-circle" size={16} color="#A7F3D0" />
                  <Text style={styles.featureText}>5 questions per category</Text>
                </View>
                <View style={styles.feature}>
                  <Ionicons name="checkmark-circle" size={16} color="#A7F3D0" />
                  <Text style={styles.featureText}>AI follow-up questions</Text>
                </View>
                <View style={styles.feature}>
                  <Ionicons name="checkmark-circle" size={16} color="#A7F3D0" />
                  <Text style={styles.featureText}>Instant feedback</Text>
                </View>
              </View>
            </LinearGradient>
          </TouchableOpacity>

          {/* Personalized Practice Mode */}
          <TouchableOpacity 
            style={styles.modeCard}
            onPress={handlePersonalizedPractice}
          >
            <LinearGradient
              colors={['#059669', '#0D9488']}
              style={styles.modeGradient}
            >
              <View style={styles.modeHeader}>
                <View style={styles.modeIcon}>
                  <Ionicons name="person" size={32} color="white" />
                </View>
                <View style={styles.modeInfo}>
                  <Text style={styles.modeTitle}>Personalized Practice</Text>
                  <Text style={styles.modeTagline}>Tailored for you</Text>
                </View>
              </View>
              
              <Text style={styles.modeDescription}>
                Upload your resume and get AI-generated questions based on your experience, 
                skills, and career background.
              </Text>
              
              <View style={styles.modeFeatures}>
                <View style={styles.feature}>
                  <Ionicons name="checkmark-circle" size={16} color="#A7F3D0" />
                  <Text style={styles.featureText}>Resume-based questions</Text>
                </View>
                <View style={styles.feature}>
                  <Ionicons name="checkmark-circle" size={16} color="#A7F3D0" />
                  <Text style={styles.featureText}>5-8 tailored questions</Text>
                </View>
                <View style={styles.feature}>
                  <Ionicons name="checkmark-circle" size={16} color="#A7F3D0" />
                  <Text style={styles.featureText}>AI follow-up questions</Text>
                </View>
                <View style={styles.feature}>
                  <Ionicons name="checkmark-circle" size={16} color="#A7F3D0" />
                  <Text style={styles.featureText}>PDF/DOCX support</Text>
                </View>
              </View>
            </LinearGradient>
          </TouchableOpacity>
        </View>
      </LinearGradient>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  gradient: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 10,
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: 'white',
  },
  placeholder: {
    width: 40,
  },
  content: {
    flex: 1,
    paddingHorizontal: 20,
    paddingTop: 20,
  },
  titleContainer: {
    alignItems: 'center',
    marginBottom: 40,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: 'white',
    textAlign: 'center',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 16,
    color: 'rgba(255, 255, 255, 0.8)',
    textAlign: 'center',
    paddingHorizontal: 20,
  },
  modeCard: {
    marginBottom: 20,
    borderRadius: 16,
    overflow: 'hidden',
    elevation: 8,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.3,
    shadowRadius: 8,
  },
  modeGradient: {
    padding: 24,
  },
  modeHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  modeIcon: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 16,
  },
  modeInfo: {
    flex: 1,
  },
  modeTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: 'white',
    marginBottom: 4,
  },
  modeTagline: {
    fontSize: 14,
    color: 'rgba(255, 255, 255, 0.8)',
  },
  modeDescription: {
    fontSize: 16,
    color: 'rgba(255, 255, 255, 0.9)',
    lineHeight: 24,
    marginBottom: 20,
  },
  modeFeatures: {
    gap: 8,
  },
  feature: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  featureText: {
    fontSize: 14,
    color: 'rgba(255, 255, 255, 0.9)',
  },
});