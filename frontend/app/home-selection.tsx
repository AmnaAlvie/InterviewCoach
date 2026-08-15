import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Dimensions, Image } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '@/contexts/AuthContext';

const { width, height } = Dimensions.get('window');

export default function HomeSelectionScreen() {
  const { user } = useAuth();
  const userName = user?.name || 'User';

  const handleClassicMode = () => {
    console.log('📱 Navigating to Classic Mode (existing dashboard)');
    router.replace('/(tabs)');
  };

  const handlePersonalizedMode = () => {
    console.log('🎯 Navigating to Personalized Mode');
    router.push('/resume-upload');
  };

  return (
    <LinearGradient
      colors={['#1A1B23', '#2D1B69', '#1A1B23']}
      style={styles.container}
    >
      <SafeAreaView style={styles.safeArea}>
        {/* Header */}
        <View style={styles.header}>
          <View style={styles.welcomeSection}>
            <Image 
              source={require('../assets/images/robot.png')}
              style={styles.robotImage}
            />
            <Text style={styles.welcomeTitle}>
              Welcome back, {userName}! 
            </Text>
            <Text style={styles.welcomeSubtitle}>
              Choose how you'd like to practice today
            </Text>
          </View>
        </View>

        {/* Mode Selection Cards */}
        <View style={styles.modesContainer}>
          
          {/* Classic Mode Card */}
          <TouchableOpacity
            style={styles.modeCard}
            onPress={handleClassicMode}
            activeOpacity={0.8}
          >
            <LinearGradient
              colors={['rgba(139, 92, 246, 0.15)', 'rgba(168, 85, 247, 0.15)']}
              style={styles.cardGradient}
            >
              <View style={styles.cardHeader}>
                <View style={styles.iconContainer}>
                  <LinearGradient
                    colors={['#8B5CF6', '#A855F7']}
                    style={styles.iconGradient}
                  >
                    <Ionicons name="flash" size={28} color="#FFFFFF" />
                  </LinearGradient>
                </View>
                <View style={styles.cardBadge}>
                  <Text style={styles.badgeText}>CLASSIC</Text>
                </View>
              </View>
              
              <View style={styles.cardContent}>
                <Text style={styles.cardTitle}>Quick Practice</Text>
                <Text style={styles.cardDescription}>
                  Jump right in with curated interview questions organized by category. 
                  Perfect for quick practice sessions with instant AI feedback.
                </Text>
                
                <View style={styles.featuresList}>
                  <View style={styles.featureItem}>
                    <Ionicons name="checkmark-circle" size={16} color="#10B981" />
                    <Text style={styles.featureText}>Curated question banks</Text>
                  </View>
                  <View style={styles.featureItem}>
                    <Ionicons name="checkmark-circle" size={16} color="#10B981" />
                    <Text style={styles.featureText}>AI-powered feedback</Text>
                  </View>
                  <View style={styles.featureItem}>
                    <Ionicons name="checkmark-circle" size={16} color="#10B981" />
                    <Text style={styles.featureText}>Follow-up questions</Text>
                  </View>
                </View>
              </View>

              <View style={styles.cardFooter}>
                <Text style={styles.startText}>Start Practicing</Text>
                <Ionicons name="arrow-forward" size={20} color="#8B5CF6" />
              </View>
            </LinearGradient>
          </TouchableOpacity>

          {/* Personalized Mode Card */}
          <TouchableOpacity
            style={[styles.modeCard, styles.personalizedCard]}
            onPress={handlePersonalizedMode}
            activeOpacity={0.8}
          >
            <LinearGradient
              colors={['rgba(236, 72, 153, 0.15)', 'rgba(244, 114, 182, 0.15)']}
              style={styles.cardGradient}
            >
              <View style={styles.cardHeader}>
                <View style={styles.iconContainer}>
                  <LinearGradient
                    colors={['#EC4899', '#F472B6']}
                    style={styles.iconGradient}
                  >
                    <Ionicons name="person" size={28} color="#FFFFFF" />
                  </LinearGradient>
                </View>
                <View style={[styles.cardBadge, styles.personalizedBadge]}>
                  <Text style={styles.badgeText}>PERSONALIZED</Text>
                </View>
              </View>
              
              <View style={styles.cardContent}>
                <Text style={styles.cardTitle}>Resume-Based Practice</Text>
                <Text style={styles.cardDescription}>
                  Upload your resume to get personalized interview questions tailored 
                  specifically to your skills, experience, and career background.
                </Text>
                
                <View style={styles.featuresList}>
                  <View style={styles.featureItem}>
                    <Ionicons name="checkmark-circle" size={16} color="#10B981" />
                    <Text style={styles.featureText}>Resume analysis</Text>
                  </View>
                  <View style={styles.featureItem}>
                    <Ionicons name="checkmark-circle" size={16} color="#10B981" />
                    <Text style={styles.featureText}>Tailored questions</Text>
                  </View>
                  <View style={styles.featureItem}>
                    <Ionicons name="checkmark-circle" size={16} color="#10B981" />
                    <Text style={styles.featureText}>Smart follow-ups</Text>
                  </View>
                </View>
              </View>

              <View style={styles.cardFooter}>
                <Text style={styles.startText}>Upload Resume</Text>
                <Ionicons name="arrow-forward" size={20} color="#EC4899" />
              </View>
            </LinearGradient>
          </TouchableOpacity>
        </View>

        {/* Footer */}
        <View style={styles.footer}>
          <Text style={styles.footerText}>
            Both modes include AI feedback and progress tracking
          </Text>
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
  header: {
    paddingHorizontal: 24,
    paddingTop: 10,
    paddingBottom: 20,
    alignItems: 'center',
    minHeight: 160, // Ensure minimum height for header
  },
  welcomeSection: {
    alignItems: 'center',
  },
  robotImage: {
    width: 60,
    height: 60,
    marginBottom: 12,
    borderRadius: 30,
  },
  welcomeTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#FFFFFF',
    textAlign: 'center',
    marginBottom: 6,
    textShadowColor: 'rgba(139, 92, 246, 0.3)',
    textShadowOffset: { width: 0, height: 2 },
    textShadowRadius: 8,
  },
  welcomeSubtitle: {
    fontSize: 14,
    color: '#9CA3AF',
    textAlign: 'center',
    lineHeight: 20,
  },
  modesContainer: {
    flex: 1,
    paddingHorizontal: 24,
    gap: 16,
    minHeight: 600, // Ensure minimum height for cards
  },
  modeCard: {
    flex: 1,
    minHeight: 180,
    maxHeight: 420,
    borderRadius: 20,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
    elevation: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
  },
  personalizedCard: {
    borderColor: 'rgba(236, 72, 153, 0.2)',
  },
  cardGradient: {
    flex: 1,
    padding: 20,
    justifyContent: 'space-between',
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  iconContainer: {
    borderRadius: 14,
    overflow: 'hidden',
  },
  iconGradient: {
    width: 48,
    height: 48,
    justifyContent: 'center',
    alignItems: 'center',
  },
  cardBadge: {
    backgroundColor: 'rgba(139, 92, 246, 0.2)',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: 'rgba(139, 92, 246, 0.3)',
  },
  personalizedBadge: {
    backgroundColor: 'rgba(236, 72, 153, 0.2)',
    borderColor: 'rgba(236, 72, 153, 0.3)',
  },
  badgeText: {
    fontSize: 9,
    fontWeight: 'bold',
    color: '#FFFFFF',
    letterSpacing: 0.5,
  },
  cardContent: {
    flex: 1,
  },
  cardTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#FFFFFF',
    marginBottom: 8,
  },
  cardDescription: {
    fontSize: 13,
    color: '#D1D5DB',
    lineHeight: 18,
    marginBottom: 12,
  },
  featuresList: {
    gap: 8,
  },
  featureItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  featureText: {
    fontSize: 12,
    color: '#E5E7EB',
  },
  cardFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 12,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: 'rgba(255, 255, 255, 0.1)',
  },
  startText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  footer: {
    paddingHorizontal: 24,
    paddingBottom: 20,
    paddingTop: 10,
    alignItems: 'center',
  },
  footerText: {
    fontSize: 14,
    color: '#6B7280',
    textAlign: 'center',
  },
});