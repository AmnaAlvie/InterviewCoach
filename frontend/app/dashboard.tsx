
import { router } from 'expo-router';
import React, { useState, useEffect , useCallback} from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, Alert, Image, Dimensions, Modal } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { useFocusEffect } from '@react-navigation/native';
import { useAuth } from '@/contexts/AuthContext';

const { width } = Dimensions.get('window');

export default function DashboardScreen() {
  const { user, token, logout, isAuthenticated, isLoading } = useAuth();
  const [recentSessions, setRecentSessions] = useState([]);
  const [isLoadingSessions, setIsLoadingSessions] = useState(true);
  const [showProfileModal, setShowProfileModal] = useState(false);

  // Get user name from auth context or default
  const userName = user?.name || 'Guest';

  // Fetch recent sessions from backend
  const fetchRecentSessions = async () => {
    try {
      console.log('🔍 Fetching recent sessions...');
      setIsLoadingSessions(true);
      
      // Include authorization header if user is authenticated
      const headers: { [key: string]: string } = {
        'Content-Type': 'application/json',
      };
      
      if (token) {
        headers['Authorization'] = `Bearer ${token}`;
      }
      
      const response = await fetch('http://192.168.1.20:3000/api/history/sessions', {
        headers
      });
      
      if (response.ok) {
        const data = await response.json();
        console.log('📚 Fetched data:', data);
        
        // Extract sessions array from response
        const sessions = data.sessions || [];
        
        // Map sessions to UI format and get most recent ones
        const mappedSessions = sessions
          .sort((a: any, b: any) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()) // Sort by most recent
          .slice(0, 3) // Take only top 3
          .map((session: any, index: number) => {
            const categoryMap: { [key: string]: { icon: string; gradient: string[] } } = {
              'Behavioral': { icon: '💼', gradient: ['#8B5CF6', '#A855F7'] },
              'Technical': { icon: '⚙️', gradient: ['#EC4899', '#F472B6'] },
              'General': { icon: '🎯', gradient: ['#06B6D4', '#67E8F9'] },
              'Leadership': { icon: '👔', gradient: ['#10B981', '#6EE7B7'] }
            };
            
            const categoryInfo = categoryMap[session.category] || { icon: '📝', gradient: ['#6366F1', '#8B5CF6'] };
            const startTime = new Date(session.createdAt);
            const timeString = startTime.toLocaleTimeString('en-US', { 
              hour: '2-digit', 
              minute: '2-digit',
              hour12: false 
            });
            
            // Create subtitle based on first question or generic text
            let subtitle = `${session.questions.length}/${session.totalQuestions || session.questions.length} questions completed`;
            if (session.questions.length > 0) {
              const firstQuestion = session.questions[0].question;
              subtitle = firstQuestion.length > 30 
                ? firstQuestion.substring(0, 30) + '...'
                : firstQuestion;
            }
            
            return {
              id: session._id || session.id || index,
              title: `${session.category} Interview`,
              subtitle: subtitle,
              time: timeString,
              icon: categoryInfo.icon,
              gradient: categoryInfo.gradient,
              status: session.questions.length > 0 ? 'completed' : 'in-progress',
              sessionData: session
            };
          });
        
        setRecentSessions(mappedSessions);
        console.log('✅ Mapped sessions for UI:', mappedSessions);
      } else {
        console.error('❌ Failed to fetch sessions:', response.status);
        setRecentSessions([]); // Show empty state
      }
    } catch (error) {
      console.error('❌ Error fetching sessions:', error);
      setRecentSessions([]); // Show empty state on error
    } finally {
      setIsLoadingSessions(false);
    }
  };

  // Redirect to welcome if not authenticated
  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      router.replace('/welcome');
    }
  }, [isAuthenticated, isLoading]);

  // Fetch sessions on component mount
  useEffect(() => {
    fetchRecentSessions();
  }, []);

  // Focus listener to refresh sessions when returning to dashboard
  useFocusEffect(
    useCallback(() => {
      console.log('🎯 Dashboard focused - refreshing sessions...');
      fetchRecentSessions();
    }, [])
  );

  // Show loading while checking auth
  if (isLoading) {
    return (
      <LinearGradient
        colors={['#1A1B23', '#2D1B69', '#1A1B23']}
        style={styles.container}
      >
        <SafeAreaView style={styles.safeArea}>
          <View style={styles.header}>
            <Text style={styles.welcomeText}>Loading...</Text>
          </View>
        </SafeAreaView>
      </LinearGradient>
    );
  }

  const handleProfilePress = () => {
    if (!isAuthenticated) {
      // If not authenticated, navigate to auth screen
      router.push('/auth');
      return;
    }

    // Show custom profile modal
    setShowProfileModal(true);
  };

  const handleLogout = async () => {
    setShowProfileModal(false);
    await logout();
    Alert.alert('Logged Out', 'You have been logged out successfully.');
  };

  const interviewTypes = [
    {
      id: 1,
      title: 'Behavioral',
      emoji: '💼',
      description: 'Practice soft skills and situational questions',
      gradient: ['#8B5CF6', '#A855F7'] as const,
      questions: 5,
      difficulty: 'Medium',
      icon: '💼'
    },
    {
      id: 2,
      title: 'Technical',
      emoji: '⚙️',
      description: 'Coding and technical knowledge questions',
      gradient: ['#EC4899', '#F472B6'] as const,
      questions: 5,
      difficulty: 'Hard',
      icon: '⚙️'
    },
    {
      id: 3,
      title: 'General',
      emoji: '🎯',
      description: 'Common interview questions for any role',
      gradient: ['#06B6D4', '#67E8F9'] as const,
      questions: 5,
      difficulty: 'Easy',
      icon: '🎯'
    },
    {
      id: 4,
      title: 'Leadership',
      emoji: '👔',
      description: 'Management and leadership scenarios',
      gradient: ['#10B981', '#6EE7B7'] as const,
      questions: 5,
      difficulty: 'Medium',
      icon: '👔'
    }
  ];

  const handleStartPractice = (type: any) => {
    console.log('Starting practice for:', type.title);
    
    const category = type.title.replace(/[^\w\s]/g, '').replace('Interview', '').trim();
    
    Alert.alert(
      'Starting Practice Session',
      `Ready to practice ${type.title}?\n\n• ${type.questions} questions\n• AI-powered feedback\n• Personalized coaching`,
      [
        {
          text: 'Cancel',
          style: 'cancel'
        },
        {
          text: 'Start Practice',
          onPress: () => {
            router.push({
              pathname: '/practice',
              params: { category: category }
            });
          }
        }
      ]
    );
  };

  return (
    <LinearGradient
      colors={['#1A1B23', '#2D1B69', '#1A1B23']}
      style={styles.container}
    >
      <SafeAreaView style={styles.safeArea}>
        <ScrollView showsVerticalScrollIndicator={false} style={styles.scrollView}>
          
          {/* Enhanced Header */}
          <View style={styles.header}>
            <View style={styles.headerTop}>
              <View style={styles.welcomeContainer}>
                <Text style={styles.greeting}>
                  <Text style={styles.greetingText}>Hi, {userName}</Text>
                  <Text style={styles.waveEmoji}>👋</Text>
                </Text>
                <Text style={styles.welcomeText}>How may I help you today?</Text>
              </View>
              <TouchableOpacity style={styles.profileButton} onPress={handleProfilePress}>
                <Image 
                  source={require('../assets/images/robot.png')}
                  style={styles.profileImage}
                />
              </TouchableOpacity>
            </View>
          </View>

          {/* All Interview Types */}
          <View style={styles.allTypesSection}>
            <Text style={styles.sectionTitle}>All Interview Types</Text>
            {interviewTypes.map((type) => (
              <TouchableOpacity
                key={type.id}
                style={styles.typeCard}
                onPress={() => handleStartPractice(type)}
              >
                <LinearGradient
                  colors={type.gradient}
                  style={styles.typeGradient}
                >
                  <View style={styles.typeIcon}>
                    <Text style={styles.typeEmoji}>{type.icon}</Text>
                  </View>
                </LinearGradient>
                <View style={styles.typeContent}>
                  <Text style={styles.typeTitle}>{type.title}</Text>
                  <Text style={styles.typeDescription}>{type.description}</Text>
                  <Text style={styles.typeQuestions}>{type.questions} questions • {type.difficulty}</Text>
                </View>
                <Text style={styles.typeArrow}>↗</Text>
              </TouchableOpacity>
            ))}
          </View>

          {/* History Section */}
          <View style={styles.historySection}>
            <View style={styles.historyHeader}>
              <Text style={styles.historyTitle}>History</Text>
              <TouchableOpacity>
                <Text style={styles.seeAll}>See all</Text>
              </TouchableOpacity>
            </View>

            {isLoadingSessions ? (
              <View style={styles.historyItem}>
                <Text style={styles.historyItemSubtitle}>Loading recent sessions...</Text>
              </View>
            ) : recentSessions.length > 0 ? (
              recentSessions.map((session: any) => (
                <TouchableOpacity key={session.id} style={styles.historyItem} onPress={() => {
    console.log('🎯 Opening chat detail for session:', session.id);
    router.push({
      pathname: '/chat-detail',
      params: { sessionId: session.id }
    });
  }}>
                  <View style={styles.historyIcon}>
                    <LinearGradient
                      colors={session.gradient}
                      style={styles.historyIconGradient}
                    >
                      <Text style={styles.historyEmoji}>{session.icon}</Text>
                    </LinearGradient>
                  </View>
                  <View style={styles.historyContent}>
                    <Text style={styles.historyItemTitle}>{session.title}</Text>
                    <Text style={styles.historyItemSubtitle}>{session.subtitle}</Text>
                  </View>
                  <View style={styles.historyMeta}>
                    <Text style={styles.historyTime}>{session.time}</Text>
                    <View style={styles.statusIndicator}>
                      <Text style={[styles.statusText, { 
                        color: session.status === 'completed' ? '#10B981' : '#F59E0B' 
                      }]}>
                        {session.status === 'completed' ? '✓' : '○'}
                      </Text>
                    </View>
                  </View>
                </TouchableOpacity>
              ))
            ) : (
              <View style={styles.historyItem}>
                <Text style={styles.historyItemSubtitle}>No practice sessions yet. Start your first interview!</Text>
              </View>
            )}
          </View>

        </ScrollView>
      </SafeAreaView>

      {/* Custom Profile Modal */}
      <Modal
        animationType="fade"
        transparent={true}
        visible={showProfileModal}
        onRequestClose={() => setShowProfileModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <LinearGradient
              colors={['#1A1B23', '#2D1B69', '#1A1B23']}
              style={styles.modalGradient}
            >
              {/* Modal Header */}
              <View style={styles.modalHeader}>
                <View style={styles.modalProfileSection}>
                  <View style={styles.modalProfileImageContainer}>
                    <Image 
                      source={require('../assets/images/robot.png')}
                      style={styles.modalProfileImage}
                    />
                  </View>
                  <View style={styles.modalUserInfo}>
                    <Text style={styles.modalUserName}>Hi, {user?.name || 'User'}! 👋</Text>
                    <Text style={styles.modalUserEmail}>{user?.email || 'N/A'}</Text>
                  </View>
                </View>
              </View>

              {/* Modal Actions */}
              <View style={styles.modalActions}>
                <TouchableOpacity style={styles.modalActionButton} onPress={() => {
                  console.log('🔧 Navigating to Settings...');
                  setShowProfileModal(false);
                  setTimeout(() => {
                    router.push('/settings');
                  }, 100);
                }}>
                  <View style={styles.modalActionIcon}>
                    <Text style={styles.modalActionEmoji}>⚙️</Text>
                  </View>
                  <Text style={styles.modalActionText}>Settings</Text>
                  <Text style={styles.modalActionArrow}>→</Text>
                </TouchableOpacity>

                <TouchableOpacity style={styles.modalActionButton} onPress={() => {
                  console.log('📊 Navigating to Statistics...');
                  setShowProfileModal(false);
                  setTimeout(() => {
                    router.push('/statistics');
                  }, 100);
                }}>
                  <View style={styles.modalActionIcon}>
                    <Text style={styles.modalActionEmoji}>📊</Text>
                  </View>
                  <Text style={styles.modalActionText}>Statistics</Text>
                  <Text style={styles.modalActionArrow}>→</Text>
                </TouchableOpacity>

                <TouchableOpacity style={[styles.modalActionButton, styles.logoutButton]} onPress={handleLogout}>
                  <View style={styles.modalActionIcon}>
                    <Text style={styles.modalActionEmoji}>🚪</Text>
                  </View>
                  <Text style={[styles.modalActionText, styles.logoutText]}>Logout</Text>
                  <Text style={styles.modalActionArrow}>→</Text>
                </TouchableOpacity>
              </View>

              {/* Close Button */}
              <TouchableOpacity 
                style={styles.modalCloseButton} 
                onPress={() => setShowProfileModal(false)}
              >
                <Text style={styles.modalCloseText}>Close</Text>
              </TouchableOpacity>
            </LinearGradient>
          </View>
        </View>
      </Modal>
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
  scrollView: {
    flex: 1,
  },
  header: {
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 40,
  },
  headerTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  welcomeContainer: {
    flex: 1,
    paddingRight: 20,
  },
  greeting: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  greetingText: {
    fontSize: 28,
    fontWeight: '600',
    color: '#E5E7EB',
  },
  waveEmoji: {
    fontSize: 32,
    marginLeft: 8,
  },
  welcomeText: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#FFFFFF',
    lineHeight: 38,
    textShadowColor: 'rgba(139, 92, 246, 0.3)',
    textShadowOffset: { width: 0, height: 2 },
    textShadowRadius: 8,
  },
  profileButton: {
    width: 60,
    height: 60,
    borderRadius: 30,
    overflow: 'hidden',
    backgroundColor: 'rgba(255, 255, 255, 0.15)',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: 'rgba(139, 92, 246, 0.3)',
  },
  profileImage: {
    width: 50,
    height: 50,
    borderRadius: 25,
  },
  historySection: {
    paddingHorizontal: 20,
    marginBottom: 30,
  },
  historyHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  historyTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#FFFFFF',
  },
  seeAll: {
    fontSize: 14,
    color: '#8B5CF6',
    fontWeight: '500',
  },
  historyItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
  },
  historyIcon: {
    marginRight: 12,
  },
  historyIconGradient: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
  },
  historyEmoji: {
    fontSize: 18,
  },
  historyContent: {
    flex: 1,
  },
  historyItemTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#FFFFFF',
    marginBottom: 2,
  },
  historyItemSubtitle: {
    fontSize: 14,
    color: '#9CA3AF',
  },
  historyMeta: {
    alignItems: 'flex-end',
  },
  historyTime: {
    fontSize: 12,
    color: '#6B7280',
    marginBottom: 4,
  },
  moreButton: {
    padding: 4,
  },
  moreText: {
    color: '#6B7280',
    fontSize: 16,
    fontWeight: 'bold',
  },
  statusIndicator: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  statusText: {
    fontSize: 12,
    fontWeight: 'bold',
  },
  allTypesSection: {
    paddingHorizontal: 20,
    paddingBottom: 20,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#FFFFFF',
    marginBottom: 16,
  },
  typeCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
  },
  typeGradient: {
    width: 48,
    height: 48,
    borderRadius: 24,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
  },
  typeIcon: {
    width: 48,
    height: 48,
    justifyContent: 'center',
    alignItems: 'center',
  },
  typeEmoji: {
    fontSize: 20,
  },
  typeContent: {
    flex: 1,
  },
  typeTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#FFFFFF',
    marginBottom: 2,
  },
  typeDescription: {
    fontSize: 14,
    color: '#9CA3AF',
    marginBottom: 4,
  },
  typeQuestions: {
    fontSize: 12,
    color: '#6B7280',
  },
  typeArrow: {
    fontSize: 16,
    color: '#8B5CF6',
    fontWeight: 'bold',
  },
  // Modal Styles
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 20,
  },
  modalContent: {
    width: '100%',
    maxWidth: 350,
    borderRadius: 20,
    overflow: 'hidden',
    elevation: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 5 },
    shadowOpacity: 0.3,
    shadowRadius: 10,
  },
  modalGradient: {
    padding: 0,
  },
  modalHeader: {
    padding: 24,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255, 255, 255, 0.1)',
  },
  modalProfileSection: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  modalProfileImageContainer: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: 'rgba(255, 255, 255, 0.15)',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: 'rgba(139, 92, 246, 0.3)',
    marginRight: 16,
  },
  modalProfileImage: {
    width: 50,
    height: 50,
    borderRadius: 25,
  },
  modalUserInfo: {
    flex: 1,
  },
  modalUserName: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#FFFFFF',
    marginBottom: 4,
  },
  modalUserEmail: {
    fontSize: 14,
    color: '#9CA3AF',
  },
  modalActions: {
    padding: 20,
    paddingTop: 0,
  },
  modalActionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
  },
  logoutButton: {
    backgroundColor: 'rgba(239, 68, 68, 0.1)',
    borderColor: 'rgba(239, 68, 68, 0.2)',
  },
  modalActionIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  modalActionEmoji: {
    fontSize: 18,
  },
  modalActionText: {
    flex: 1,
    fontSize: 16,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  logoutText: {
    color: '#EF4444',
  },
  modalActionArrow: {
    fontSize: 16,
    color: '#8B5CF6',
    fontWeight: 'bold',
  },
  modalCloseButton: {
    margin: 20,
    marginTop: 0,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    borderRadius: 12,
    paddingVertical: 12,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.2)',
  },
  modalCloseText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#9CA3AF',
  },
});