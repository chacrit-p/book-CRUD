import * as LocalAuthentication from 'expo-local-authentication';
import React, { useEffect, useState } from 'react';
import {
    ActivityIndicator,
    Alert,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from 'react-native';
import { IconSymbol } from './ui/IconSymbol';

interface AuthenticationScreenProps {
  onAuthSuccess: () => void;
}

export default function AuthenticationScreen({ onAuthSuccess }: AuthenticationScreenProps) {
  const [isAuthenticating, setIsAuthenticating] = useState(false);
  const [biometricType, setBiometricType] = useState<string>('');
  const [hasHardware, setHasHardware] = useState(false);
  const [isEnrolled, setIsEnrolled] = useState(false);

  useEffect(() => {
    checkBiometricSupport();
  }, []);

  const checkBiometricSupport = async () => {
    try {
      // ตรวจสอบว่าอุปกรณ์รองรับการยืนยันตัวตนหรือไม่
      const hasHardwareSupport = await LocalAuthentication.hasHardwareAsync();
      setHasHardware(hasHardwareSupport);

      if (hasHardwareSupport) {
        // ตรวจสอบว่ามีการลงทะเบียนข้อมูลชีวมิติหรือไม่
        const isEnrolledResult = await LocalAuthentication.isEnrolledAsync();
        setIsEnrolled(isEnrolledResult);

        // ตรวจสอบประเภทของการยืนยันตัวตนที่รองรับ
        const supportedTypes = await LocalAuthentication.supportedAuthenticationTypesAsync();
        
        if (supportedTypes.includes(LocalAuthentication.AuthenticationType.FACIAL_RECOGNITION)) {
          setBiometricType('Face ID');
        } else if (supportedTypes.includes(LocalAuthentication.AuthenticationType.FINGERPRINT)) {
          setBiometricType('Touch ID');
        } else {
          setBiometricType('PIN/Pattern');
        }
      }
    } catch (error) {
      console.error('Error checking biometric support:', error);
    }
  };

  const authenticate = async () => {
    if (!hasHardware) {
      Alert.alert(
        'ไม่รองรับ',
        'อุปกรณ์นี้ไม่รองรับการยืนยันตัวตนด้วยชีวมิติ',
        [{ text: 'ตกลง' }]
      );
      return;
    }

    if (!isEnrolled) {
      Alert.alert(
        'ไม่พบข้อมูลชีวมิติ',
        'กรุณาตั้งค่าการยืนยันตัวตนในการตั้งค่าอุปกรณ์ก่อน',
        [{ text: 'ตกลง' }]
      );
      return;
    }

    setIsAuthenticating(true);

    try {
      const result = await LocalAuthentication.authenticateAsync({
        promptMessage: 'ยืนยันตัวตนเพื่อเข้าใช้งานแอป',
        cancelLabel: 'ยกเลิก',
        fallbackLabel: 'ใช้รหัสผ่าน',
        disableDeviceFallback: false,
      });

      if (result.success) {
        onAuthSuccess();
      } else {
        if (result.error === 'user_cancel') {
          Alert.alert('ยกเลิก', 'การยืนยันตัวตนถูกยกเลิก');
        } else if (result.error === 'user_fallback') {
          // ผู้ใช้เลือกใช้รหัสผ่านแทน
          authenticateWithPasscode();
        } else {
          Alert.alert('ล้มเหลว', 'การยืนยันตัวตนล้มเหลว กรุณาลองใหม่อีกครั้ง');
        }
      }
    } catch (error) {
      console.error('Authentication error:', error);
      Alert.alert('ข้อผิดพลาด', 'เกิดข้อผิดพลาดในการยืนยันตัวตน');
    } finally {
      setIsAuthenticating(false);
    }
  };

  const authenticateWithPasscode = async () => {
    try {
      const result = await LocalAuthentication.authenticateAsync({
        promptMessage: 'กรอกรหัสผ่านอุปกรณ์',
        cancelLabel: 'ยกเลิก',
        disableDeviceFallback: false,
      });

      if (result.success) {
        onAuthSuccess();
      }
    } catch (error) {
      console.error('Passcode authentication error:', error);
    }
  };

  const getBiometricIcon = () => {
    if (biometricType === 'Face ID') {
      return 'faceid';
    } else if (biometricType === 'Touch ID') {
      return 'touchid';
    } else {
      return 'lock.fill';
    }
  };

  return (
    <View style={styles.container}>
      <View style={styles.content}>
        <View style={styles.iconContainer}>
          <IconSymbol 
            name={getBiometricIcon()} 
            size={80} 
            color="#4a90e2" 
          />
        </View>

        <Text style={styles.title}>ยืนยันตัวตน</Text>
        <Text style={styles.subtitle}>
          {hasHardware && isEnrolled
            ? `ใช้ ${biometricType} เพื่อเข้าใช้งานแอปจัดการหนังสือ`
            : 'กรุณาตั้งค่าการยืนยันตัวตนในอุปกรณ์ของคุณ'}
        </Text>

        <TouchableOpacity
          style={[
            styles.authButton,
            (!hasHardware || !isEnrolled) && styles.authButtonDisabled
          ]}
          onPress={authenticate}
          disabled={isAuthenticating || !hasHardware || !isEnrolled}
        >
          {isAuthenticating ? (
            <ActivityIndicator color="#fff" size="small" />
          ) : (
            <>
              <IconSymbol 
                name={getBiometricIcon()} 
                size={24} 
                color="#fff" 
              />
              <Text style={styles.authButtonText}>
                {hasHardware && isEnrolled ? 'ยืนยันตัวตน' : 'ไม่สามารถใช้งานได้'}
              </Text>
            </>
          )}
        </TouchableOpacity>

        {hasHardware && !isEnrolled && (
          <Text style={styles.helpText}>
            กรุณาไปที่การตั้งค่าอุปกรณ์เพื่อตั้งค่า {biometricType}
          </Text>
        )}

        {!hasHardware && (
          <Text style={styles.helpText}>
            อุปกรณ์นี้ไม่รองรับการยืนยันตัวตนด้วยชีวมิติ
          </Text>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
    justifyContent: 'center',
    alignItems: 'center',
  },
  content: {
    alignItems: 'center',
    paddingHorizontal: 40,
  },
  iconContainer: {
    marginBottom: 30,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 10,
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 16,
    color: '#666',
    textAlign: 'center',
    marginBottom: 40,
    lineHeight: 24,
  },
  authButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#4a90e2',
    paddingHorizontal: 30,
    paddingVertical: 15,
    borderRadius: 12,
    minWidth: 200,
    justifyContent: 'center',
  },
  authButtonDisabled: {
    backgroundColor: '#ccc',
  },
  authButtonText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: '600',
    marginLeft: 10,
  },
  helpText: {
    fontSize: 14,
    color: '#999',
    textAlign: 'center',
    marginTop: 20,
    lineHeight: 20,
  },
});