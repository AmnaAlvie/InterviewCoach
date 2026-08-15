import React, { useState } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Alert, ActivityIndicator, Image } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import * as DocumentPicker from 'expo-document-picker';
import { useAuth } from '@/contexts/AuthContext';

export default function ResumeUploadScreen() {
  const [selectedFile, setSelectedFile] = useState<any>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [isParsing, setIsParsing] = useState(false);
  const { token } = useAuth();

  const navigateToPersonalizedPractice = (category: string, resumeData: any) => {
    console.log('Navigating to practice with category:', category);
    console.log('Resume data keys:', Object.keys(resumeData));
    
    // Navigate to practice screen inside tabs
    try {
      router.push({
        pathname: '/(tabs)/practice',
        params: { 
          category: category,
          mode: 'personalized',
          resumeData: JSON.stringify(resumeData)
        }
      });
    } catch (error) {
      console.error('Navigation error:', error);
      Alert.alert('Navigation Error', 'Failed to navigate to practice screen');
    }
  };

  const handleFilePick = async () => {
    try {
      const result = await DocumentPicker.getDocumentAsync({
        type: ['application/pdf', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'],
        copyToCacheDirectory: true,
      });

      if (!result.canceled && result.assets[0]) {
        const file = result.assets[0];
        console.log('Selected file:', file);
        setSelectedFile(file);
      }
    } catch (error) {
      console.error('Error picking document:', error);
      Alert.alert('Error', 'Failed to select document. Please try again.');
    }
  };

  const handleUploadAndParse = async () => {
    if (!selectedFile || !token) {
      Alert.alert('Error', 'Please select a file and ensure you are logged in.');
      return;
    }

    setIsUploading(true);
    setIsParsing(true);

    try {
      const formData = new FormData();
      formData.append('resume', {
        uri: selectedFile.uri,
        type: selectedFile.mimeType,
        name: selectedFile.name,
      } as any);

      const response = await fetch('http://192.168.1.20:3000/api/resume/upload', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
        },
        body: formData,
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Failed to upload resume');
      }

      console.log('Resume parsed successfully:', data);
      
      // Show category selection alert with parsed resume data
      Alert.alert(
        'Resume Parsed Successfully!',
        'Choose a category to practice with personalized questions based on your resume.',
        [
          { 
            text: 'Technical', 
            onPress: () => {
              console.log('User selected Technical category');
              navigateToPersonalizedPractice('Technical', data.resumeData);
            }
          },
          { 
            text: 'Behavioral', 
            onPress: () => {
              console.log('User selected Behavioral category');
              navigateToPersonalizedPractice('Behavioral', data.resumeData);
            }
          },
          { 
            text: 'Leadership', 
            onPress: () => {
              console.log('User selected Leadership category');
              navigateToPersonalizedPractice('Leadership', data.resumeData);
            }
          },
          { text: 'Cancel', style: 'cancel' }
        ]
      );

    } catch (error) {
      console.error('Error uploading resume:', error);
      Alert.alert('Upload Failed', error instanceof Error ? error.message : 'Failed to upload and parse resume. Please try again.');
    } finally {
      setIsUploading(false);
      setIsParsing(false);
    }
  };

  const removeFile = () => {
    setSelectedFile(null);
  };

  return (
    <LinearGradient
      colors={['#1A1B23', '#2D1B69', '#1A1B23']}
      style={styles.container}
    >
      <SafeAreaView style={styles.safeArea}>
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity 
            style={styles.backButton} 
            onPress={() => router.back()}
          >
            <LinearGradient
              colors={['rgba(139, 92, 246, 0.3)', 'rgba(168, 85, 247, 0.3)']}
              style={styles.backButtonGradient}
            >
              <Ionicons name="arrow-back" size={24} color="white" />
            </LinearGradient>
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Upload Resume</Text>
          <View style={styles.placeholder} />
        </View>

        {/* Content */}
        <View style={styles.content}>
          <View style={styles.titleContainer}>
            <View style={styles.robotContainer}>
              <Image 
                source={require('../assets/images/robot.png')}
                style={styles.robotImage}
              />
            </View>
            <Text style={styles.title}>Upload Your Resume</Text>
            <Text style={styles.subtitle}>
              We'll analyze your resume to create personalized interview questions
            </Text>
          </View>

          {/* Upload Area */}
          {!selectedFile ? (
            <>
              <TouchableOpacity 
                style={styles.uploadArea}
                onPress={handleFilePick}
              >
                <LinearGradient
                  colors={['rgba(139, 92, 246, 0.1)', 'rgba(236, 72, 153, 0.1)']}
                  style={styles.uploadAreaGradient}
                >
                  <View style={styles.uploadContent}>
                    <View style={styles.uploadIcon}>
                      <LinearGradient
                        colors={['#8B5CF6', '#A855F7']}
                        style={styles.uploadIconGradient}
                      >
                        <Ionicons name="cloud-upload-outline" size={32} color="#FFFFFF" />
                      </LinearGradient>
                    </View>
                    <Text style={styles.uploadTitle}>Select Resume</Text>
                    <Text style={styles.uploadSubtitle}>
                      Choose a PDF or DOCX file
                    </Text>
                    <View style={styles.supportedFormats}>
                      <Text style={styles.formatText}>Supported formats:</Text>
                      <Text style={styles.formatList}>PDF, DOCX</Text>
                    </View>
                  </View>
                </LinearGradient>
              </TouchableOpacity>
            </>
          ) : (
            /* Selected File Display */
            <View style={styles.selectedFileContainer}>
              <LinearGradient
                colors={['rgba(139, 92, 246, 0.1)', 'rgba(236, 72, 153, 0.1)']}
                style={styles.selectedFileGradient}
              >
                <View style={styles.fileInfo}>
                  <View style={styles.fileIcon}>
                    <LinearGradient
                      colors={['#8B5CF6', '#A855F7']}
                      style={styles.fileIconGradient}
                    >
                      <Ionicons 
                        name={selectedFile.mimeType?.includes('pdf') ? 'document' : 'document-text'} 
                        size={20} 
                        color="white" 
                      />
                    </LinearGradient>
                  </View>
                  <View style={styles.fileDetails}>
                    <Text style={styles.fileName}>{selectedFile.name}</Text>
                    <Text style={styles.fileSize}>
                      {selectedFile.size ? `${(selectedFile.size / 1024 / 1024).toFixed(2)} MB` : 'Unknown size'}
                    </Text>
                  </View>
                  <TouchableOpacity 
                    style={styles.removeButton}
                    onPress={removeFile}
                  >
                    <Ionicons name="close-circle" size={24} color="#EF4444" />
                  </TouchableOpacity>
                </View>

                {/* Processing Status */}
                {isParsing && (
                  <View style={styles.processingStatus}>
                    <ActivityIndicator size="small" color="#8B5CF6" />
                    <Text style={styles.processingText}>Parsing resume...</Text>
                  </View>
                )}

                {/* Upload Button */}
                <TouchableOpacity 
                  style={[styles.uploadButton, isUploading && styles.uploadButtonDisabled]}
                  onPress={handleUploadAndParse}
                  disabled={isUploading}
                >
                  <LinearGradient
                    colors={isUploading ? ['#6B7280', '#6B7280'] : ['#8B5CF6', '#A855F7']}
                    style={styles.uploadButtonGradient}
                  >
                    {isUploading ? (
                      <ActivityIndicator size="small" color="white" />
                    ) : (
                      <Ionicons name="arrow-forward" size={20} color="white" />
                    )}
                    <Text style={styles.uploadButtonText}>
                      {isUploading ? 'Processing...' : 'Generate Questions'}
                    </Text>
                  </LinearGradient>
                </TouchableOpacity>
              </LinearGradient>
            </View>
          )}

          {/* Info Section */}
          <View style={styles.infoSection}>
            <Text style={styles.infoTitle}>What we'll analyze:</Text>
            <View style={styles.infoList}>
              <View style={styles.infoItem}>
                <Ionicons name="checkmark-circle" size={16} color="#34D399" />
                <Text style={styles.infoText}>Work experience and roles</Text>
              </View>
              <View style={styles.infoItem}>
                <Ionicons name="checkmark-circle" size={16} color="#34D399" />
                <Text style={styles.infoText}>Technical skills and expertise</Text>
              </View>
              <View style={styles.infoItem}>
                <Ionicons name="checkmark-circle" size={16} color="#34D399" />
                <Text style={styles.infoText}>Projects and achievements</Text>
              </View>
              <View style={styles.infoItem}>
                <Ionicons name="checkmark-circle" size={16} color="#34D399" />
                <Text style={styles.infoText}>Education and certifications</Text>
              </View>
            </View>
          </View>

          {/* Privacy Note */}
          <View style={styles.privacyNote}>
            <LinearGradient
              colors={['rgba(139, 92, 246, 0.15)', 'rgba(236, 72, 153, 0.15)']}
              style={styles.privacyNoteGradient}
            >
              <Ionicons name="shield-checkmark" size={16} color="#34D399" />
              <Text style={styles.privacyText}>
                Your resume data is processed securely and not stored permanently
              </Text>
            </LinearGradient>
          </View>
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
    overflow: 'hidden',
  },
  backButtonGradient: {
    width: 40,
    height: 40,
    borderRadius: 20,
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
    marginBottom: 30,
  },
  robotContainer: {
    marginBottom: 16,
  },
  robotImage: {
    width: 60,
    height: 60,
    borderRadius: 30,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: 'white',
    textAlign: 'center',
    marginBottom: 8,
    textShadowColor: 'rgba(139, 92, 246, 0.3)',
    textShadowOffset: { width: 0, height: 2 },
    textShadowRadius: 8,
  },
  subtitle: {
    fontSize: 16,
    color: '#9CA3AF',
    textAlign: 'center',
    paddingHorizontal: 20,
    lineHeight: 22,
  },
  uploadArea: {
    borderWidth: 2,
    borderColor: 'rgba(139, 92, 246, 0.3)',
    borderStyle: 'dashed',
    borderRadius: 16,
    marginBottom: 30,
    overflow: 'hidden',
  },
  uploadAreaGradient: {
    padding: 40,
    alignItems: 'center',
  },
  uploadContent: {
    alignItems: 'center',
  },
  uploadIcon: {
    marginBottom: 16,
    borderRadius: 25,
    overflow: 'hidden',
  },
  uploadIconGradient: {
    width: 50,
    height: 50,
    borderRadius: 25,
    alignItems: 'center',
    justifyContent: 'center',
  },
  uploadTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: 'white',
    marginBottom: 8,
  },
  uploadSubtitle: {
    fontSize: 16,
    color: 'rgba(255, 255, 255, 0.7)',
    marginBottom: 20,
  },
  supportedFormats: {
    alignItems: 'center',
  },
  formatText: {
    fontSize: 14,
    color: 'rgba(255, 255, 255, 0.6)',
    marginBottom: 4,
  },
  formatList: {
    fontSize: 14,
    fontWeight: '500',
    color: 'rgba(255, 255, 255, 0.8)',
  },
  selectedFileContainer: {
    borderRadius: 16,
    marginBottom: 30,
    borderWidth: 1,
    borderColor: 'rgba(139, 92, 246, 0.3)',
    overflow: 'hidden',
  },
  selectedFileGradient: {
    padding: 20,
  },
  fileInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  fileIcon: {
    borderRadius: 20,
    marginRight: 12,
    overflow: 'hidden',
  },
  fileIconGradient: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  fileDetails: {
    flex: 1,
  },
  fileName: {
    fontSize: 16,
    fontWeight: '500',
    color: 'white',
    marginBottom: 4,
  },
  fileSize: {
    fontSize: 14,
    color: 'rgba(255, 255, 255, 0.7)',
  },
  removeButton: {
    padding: 4,
  },
  processingStatus: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
    gap: 8,
  },
  processingText: {
    fontSize: 14,
    color: 'rgba(255, 255, 255, 0.8)',
  },
  uploadButton: {
    borderRadius: 12,
    overflow: 'hidden',
  },
  uploadButtonDisabled: {
    opacity: 0.6,
  },
  uploadButtonGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 16,
    paddingHorizontal: 24,
    gap: 8,
  },
  uploadButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: 'white',
  },
  infoSection: {
    marginBottom: 20,
  },
  infoTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: 'white',
    marginBottom: 16,
  },
  infoList: {
    gap: 12,
  },
  infoItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  infoText: {
    fontSize: 14,
    color: 'rgba(255, 255, 255, 0.9)',
  },
  privacyNote: {
    borderRadius: 12,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: 'rgba(139, 92, 246, 0.2)',
  },
  privacyNoteGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    padding: 12,
  },
  privacyText: {
    flex: 1,
    fontSize: 12,
    color: 'rgba(255, 255, 255, 0.8)',
  },
});