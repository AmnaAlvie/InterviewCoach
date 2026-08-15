import React, { useState, useEffect, useContext } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { router, useLocalSearchParams } from 'expo-router';
import { useAuth } from '../contexts/AuthContext';

export default function ChatDetailScreen() {
  const { sessionId } = useLocalSearchParams();
  const { token } = useAuth();
  const [session, setSession] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    fetchSessionDetails();
  }, [sessionId]);

  const fetchSessionDetails = async () => {
    try {
      console.log('🔍 Fetching session details for ID:', sessionId);
      console.log('🔐 Token available:', !!token);
      console.log('🔐 Token preview:', token ? `${token.substring(0, 20)}...` : 'No token');
      
      const headers: any = {
        'Content-Type': 'application/json',
      };

      if (token) {
        headers.Authorization = `Bearer ${token}`;
      }

      console.log('📡 Making request to:', `http://192.168.1.20:3000/api/history/sessions/${sessionId}`);
      console.log('📋 Headers:', headers);

      const response = await fetch(`http://192.168.1.20:3000/api/history/sessions/${sessionId}`, {
        method: 'GET',
        headers,
      });
      
      console.log('📈 Response status:', response.status);
      console.log('📈 Response ok:', response.ok);
      
      if (response.ok) {
        const data = await response.json();
        setSession(data.session);
        console.log('✅ Session details loaded:', data.session);
      } else {
        const errorData = await response.text();
        console.error('❌ Failed to fetch session details:', response.status, errorData);
        Alert.alert('Error', `Failed to load chat details (${response.status}). ${errorData}`);
      }
    } catch (error) {
      console.error('❌ Error fetching session details:', error);
      const message = error instanceof Error ? error.message : String(error);
      Alert.alert('Error', `Network error: ${message}`);
    } finally {
      setIsLoading(false);
    }
  };

  const getCategoryInfo = (category: string) => {
    const categoryMap: { [key: string]: { icon: string; gradient: [string, string] } } = {
      'Behavioral': { icon: '💼', gradient: ['#8B5CF6', '#A855F7'] },
      'Technical': { icon: '⚙️', gradient: ['#EC4899', '#F472B6'] },
      'General': { icon: '🎯', gradient: ['#20223dff', '#0a5762ff'] },
      'Leadership': { icon: '👔', gradient: ['#10B981', '#6EE7B7'] }
    };
    return categoryMap[category] || { icon: '📝', gradient: ['#6366F1', '#8B5CF6'] };
  };

  const formatScore = (score: number) => {
    if (score >= 8) return { color: '#10B981', label: 'Excellent' };
    if (score >= 6) return { color: '#F59E0B', label: 'Good' };
    return { color: '#EF4444', label: 'Needs Improvement' };
  };

  if (isLoading) {
    return (
      <LinearGradient colors={['#230b2aff', '#54195aff', '#1f1033ff']} style={styles.container}>
        <SafeAreaView style={styles.safeArea}>
          <View style={styles.header}>
            <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
              <Text style={styles.backText}>← Back</Text>
            </TouchableOpacity>
            <Text style={styles.headerTitle}>Loading...</Text>
          </View>
          <View style={styles.loadingContainer}>
            <Text style={styles.loadingText}>Loading chat details...</Text>
          </View>
        </SafeAreaView>
      </LinearGradient>
    );
  }

  if (!session) {
    return (
      <LinearGradient colors={['#230b2aff', '#54195aff', '#1f1033ff']} style={styles.container}>
        <SafeAreaView style={styles.safeArea}>
          <View style={styles.header}>
            <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
              <Text style={styles.backText}>← Back</Text>
            </TouchableOpacity>
            <Text style={styles.headerTitle}>Chat Not Found</Text>
          </View>
          <View style={styles.loadingContainer}>
            <Text style={styles.errorText}>Session not found</Text>
          </View>
        </SafeAreaView>
      </LinearGradient>
    );
  }

  const categoryInfo = getCategoryInfo(session.category);
  const sessionDate = new Date(session.createdAt);

  return (
    <LinearGradient colors={['#230b2aff', '#54195aff', '#1f1033ff']} style={styles.container}>
      <SafeAreaView style={styles.safeArea}>
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
            <Text style={styles.backText}>← Back</Text>
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Chat Details</Text>
        </View>

        <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
          {/* Session Info Card */}
          <View style={styles.sessionCard}>
            <LinearGradient colors={categoryInfo.gradient} style={styles.sessionGradient}>
              <View style={styles.sessionHeader}>
                <Text style={styles.sessionIcon}>{categoryInfo.icon}</Text>
                <View style={styles.sessionInfo}>
                  <Text style={styles.sessionTitle}>{session.title}</Text>
                  <Text style={styles.sessionDate}>
                    {sessionDate.toLocaleDateString()} at {sessionDate.toLocaleTimeString()}
                  </Text>
                  <Text style={styles.sessionStats}>
                    {session.questions.length} questions • Avg Score: {session.avgScore}/10
                  </Text>
                </View>
              </View>
            </LinearGradient>
          </View>

          {/* Questions & Answers */}
          <View style={styles.questionsSection}>
            <Text style={styles.sectionTitle}>Questions & Feedback</Text>
            
            {session.questions.map((qa: any, index: number) => {
              const scoreInfo = formatScore(qa.feedback?.overallScore || 0);
              
              return (
                <View key={index} style={styles.qaCard}>
                  {/* Question */}
                  <View style={styles.questionContainer}>
                    <Text style={styles.questionLabel}>Question {index + 1}</Text>
                    <Text style={styles.questionText}>{qa.question}</Text>
                  </View>

                  {/* Answer */}
                  <View style={styles.answerContainer}>
                    <Text style={styles.answerLabel}>Your Answer</Text>
                    <Text style={styles.answerText}>{qa.answer}</Text>
                  </View>

                  {/* AI Feedback */}
                  {qa.feedback && (
                    <View style={styles.feedbackContainer}>
                      <View style={styles.feedbackHeader}>
                        <Text style={styles.feedbackLabel}>AI Feedback</Text>
                        <View style={[styles.scoreChip, { backgroundColor: scoreInfo.color }]}>
                          <Text style={styles.scoreText}>{qa.feedback.overallScore}/10</Text>
                        </View>
                      </View>

                      {/* Strengths */}
                      {qa.feedback.strengths && qa.feedback.strengths.length > 0 && (
                        <View style={styles.feedbackSection}>
                          <Text style={styles.feedbackSectionTitle}>✅ Strengths</Text>
                          {qa.feedback.strengths.map((strength: string, i: number) => (
                            <Text key={i} style={styles.feedbackPoint}>• {strength}</Text>
                          ))}
                        </View>
                      )}

                      {/* Improvements */}
                      {qa.feedback.improvements && qa.feedback.improvements.length > 0 && (
                        <View style={styles.feedbackSection}>
                          <Text style={styles.feedbackSectionTitle}>🎯 Areas for Improvement</Text>
                          {qa.feedback.improvements.map((improvement: string, i: number) => (
                            <Text key={i} style={styles.feedbackPoint}>• {improvement}</Text>
                          ))}
                        </View>
                      )}

                      {/* Tips */}
                      {qa.feedback.tips && qa.feedback.tips.length > 0 && (
                        <View style={styles.feedbackSection}>
                          <Text style={styles.feedbackSectionTitle}>💡 Actionable Tips</Text>
                          {qa.feedback.tips.map((tip: string, i: number) => (
                            <Text key={i} style={styles.feedbackPoint}>• {tip}</Text>
                          ))}
                        </View>
                      )}

                      {/* Coach Message */}
                      {qa.feedback.coachMessage && (
                        <View style={styles.coachMessageContainer}>
                          <Text style={styles.coachLabel}>👩‍🏫 Coach Sarah says:</Text>
                          <Text style={styles.coachMessage}>{qa.feedback.coachMessage}</Text>
                        </View>
                      )}
                    </View>
                  )}
                </View>
              );
            })}
          </View>
        </ScrollView>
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
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255, 255, 255, 0.1)',
  },
  backButton: {
    marginRight: 16,
  },
  backText: {
    color: '#8B5CF6',
    fontSize: 16,
    fontWeight: '500',
  },
  headerTitle: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: 'bold',
  },
  scrollView: {
    flex: 1,
    paddingHorizontal: 20,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    color: '#9CA3AF',
    fontSize: 16,
  },
  errorText: {
    color: '#EF4444',
    fontSize: 16,
  },
  sessionCard: {
    marginTop: 20,
    borderRadius: 16,
    overflow: 'hidden',
  },
  sessionGradient: {
    padding: 20,
  },
  sessionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  sessionIcon: {
    fontSize: 32,
    marginRight: 16,
  },
  sessionInfo: {
    flex: 1,
  },
  sessionTitle: {
    color: '#FFFFFF',
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 4,
  },
  sessionDate: {
    color: 'rgba(255, 255, 255, 0.8)',
    fontSize: 14,
    marginBottom: 4,
  },
  sessionStats: {
    color: 'rgba(255, 255, 255, 0.9)',
    fontSize: 14,
    fontWeight: '500',
  },
  questionsSection: {
    marginTop: 24,
    marginBottom: 20,
  },
  sectionTitle: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 16,
  },
  qaCard: {
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderRadius: 16,
    padding: 16,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
  },
  questionContainer: {
    marginBottom: 16,
  },
  questionLabel: {
    color: '#8B5CF6',
    fontSize: 12,
    fontWeight: '600',
    textTransform: 'uppercase',
    marginBottom: 4,
  },
  questionText: {
    color: '#FFFFFF',
    fontSize: 16,
    lineHeight: 24,
  },
  answerContainer: {
    marginBottom: 16,
  },
  answerLabel: {
    color: '#06B6D4',
    fontSize: 12,
    fontWeight: '600',
    textTransform: 'uppercase',
    marginBottom: 4,
  },
  answerText: {
    color: '#E5E7EB',
    fontSize: 14,
    lineHeight: 20,
  },
  feedbackContainer: {
    backgroundColor: 'rgba(255, 255, 255, 0.03)',
    borderRadius: 12,
    padding: 16,
  },
  feedbackHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  feedbackLabel: {
    color: '#F59E0B',
    fontSize: 12,
    fontWeight: '600',
    textTransform: 'uppercase',
  },
  scoreChip: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
  },
  scoreText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: 'bold',
  },
  feedbackSection: {
    marginBottom: 12,
  },
  feedbackSectionTitle: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 6,
  },
  feedbackPoint: {
    color: '#D1D5DB',
    fontSize: 13,
    lineHeight: 18,
    marginBottom: 2,
  },
  coachMessageContainer: {
    backgroundColor: 'rgba(139, 92, 246, 0.1)',
    borderRadius: 8,
    padding: 12,
    marginTop: 8,
  },
  coachLabel: {
    color: '#8B5CF6',
    fontSize: 12,
    fontWeight: '600',
    marginBottom: 4,
  },
  coachMessage: {
    color: '#E5E7EB',
    fontSize: 13,
    lineHeight: 18,
    fontStyle: 'italic',
  },
});