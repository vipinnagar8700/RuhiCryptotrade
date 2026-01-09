// screens/AuthScreen.js
import { Ionicons } from '@expo/vector-icons';
import { useState } from 'react';
import {
    Alert,
    KeyboardAvoidingView,
    Platform,
    ScrollView,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAuth } from '../context/AuthContext';

const AuthScreen = () => {
    const { login, signup } = useAuth();
    const [isLogin, setIsLogin] = useState(true);
    const [showPassword, setShowPassword] = useState(false);
    const [loading, setLoading] = useState(false);
    const [formData, setFormData] = useState({
        name: '',
        email: '',
        password: '',
        confirmPassword: '',
    });

    const handleSubmit = async () => {
        if (loading) return;

        setLoading(true);
        try {
            let result;
            if (isLogin) {
                result = await login(formData.email, formData.password);
            } else {
                if (formData.password !== formData.confirmPassword) {
                    Alert.alert('Error', 'Passwords do not match');
                    setLoading(false);
                    return;
                }
                result = await signup(formData.email, formData.password, formData.name);
            }

            if (!result.success) {
                Alert.alert('Error', result.error);
            }
        } catch (error) {
            Alert.alert('Error', 'Something went wrong');
        }
        setLoading(false);
    };

    const updateFormData = (field, value) => {
        setFormData(prev => ({ ...prev, [field]: value }));
    };

    return (
        <SafeAreaView className="flex-1 bg-primary-900">
            <KeyboardAvoidingView
                behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
                className="flex-1"
            >
                <ScrollView
                    contentContainerStyle={{ flexGrow: 1 }}
                    keyboardShouldPersistTaps="handled"
                >
                    <View className="flex-1 justify-center px-6 py-12">
                        {/* Header */}
                        <View className="items-center mb-12">
                            <View className="w-20 h-20 bg-primary-500 rounded-full items-center justify-center mb-6">
                                <Ionicons name="trending-up" size={40} color="white" />
                            </View>
                            <Text className="text-4xl font-bold text-white mb-2">
                                CryptoTrader
                            </Text>
                            <Text className="text-gray-300 text-center text-lg">
                                {isLogin ? 'Welcome back!' : 'Join us today!'}
                            </Text>
                        </View>

                        {/* Form */}
                        <View className="space-y-6">
                            {/* Name field for signup */}
                            {!isLogin && (
                                <View>
                                    <Text className="text-gray-300 text-sm font-medium mb-2">
                                        Full Name
                                    </Text>
                                    <View className="bg-gray-800 rounded-xl px-4 py-4 flex-row items-center">
                                        <Ionicons name="person-outline" size={20} color="#9ca3af" />
                                        <TextInput
                                            className="flex-1 text-white ml-3 text-base"
                                            placeholder="Enter your name"
                                            placeholderTextColor="#6b7280"
                                            value={formData.name}
                                            onChangeText={(text) => updateFormData('name', text)}
                                        />
                                    </View>
                                </View>
                            )}

                            {/* Email field */}
                            <View>
                                <Text className="text-gray-300 text-sm font-medium mb-2">
                                    Email
                                </Text>
                                <View className="bg-gray-800 rounded-xl px-4 py-4 flex-row items-center">
                                    <Ionicons name="mail-outline" size={20} color="#9ca3af" />
                                    <TextInput
                                        className="flex-1 text-white ml-3 text-base"
                                        placeholder="Enter your email"
                                        placeholderTextColor="#6b7280"
                                        value={formData.email}
                                        onChangeText={(text) => updateFormData('email', text)}
                                        keyboardType="email-address"
                                        autoCapitalize="none"
                                    />
                                </View>
                            </View>

                            {/* Password field */}
                            <View>
                                <Text className="text-gray-300 text-sm font-medium mb-2">
                                    Password
                                </Text>
                                <View className="bg-gray-800 rounded-xl px-4 py-4 flex-row items-center">
                                    <Ionicons name="lock-closed-outline" size={20} color="#9ca3af" />
                                    <TextInput
                                        className="flex-1 text-white ml-3 text-base"
                                        placeholder="Enter your password"
                                        placeholderTextColor="#6b7280"
                                        value={formData.password}
                                        onChangeText={(text) => updateFormData('password', text)}
                                        secureTextEntry={!showPassword}
                                    />
                                    <TouchableOpacity
                                        onPress={() => setShowPassword(!showPassword)}
                                        className="ml-2"
                                    >
                                        <Ionicons
                                            name={showPassword ? 'eye-outline' : 'eye-off-outline'}
                                            size={20}
                                            color="#9ca3af"
                                        />
                                    </TouchableOpacity>
                                </View>
                            </View>

                            {/* Confirm Password field for signup */}
                            {!isLogin && (
                                <View>
                                    <Text className="text-gray-300 text-sm font-medium mb-2">
                                        Confirm Password
                                    </Text>
                                    <View className="bg-gray-800 rounded-xl px-4 py-4 flex-row items-center">
                                        <Ionicons name="lock-closed-outline" size={20} color="#9ca3af" />
                                        <TextInput
                                            className="flex-1 text-white ml-3 text-base"
                                            placeholder="Confirm your password"
                                            placeholderTextColor="#6b7280"
                                            value={formData.confirmPassword}
                                            onChangeText={(text) => updateFormData('confirmPassword', text)}
                                            secureTextEntry={!showPassword}
                                        />
                                    </View>
                                </View>
                            )}

                            {/* Submit Button */}
                            <TouchableOpacity
                                onPress={handleSubmit}
                                disabled={loading}
                                className={`bg-primary-500 rounded-xl py-4 items-center ${loading ? 'opacity-50' : ''
                                    }`}
                            >
                                <Text className="text-white font-semibold text-lg">
                                    {loading ? 'Please wait...' : isLogin ? 'Sign In' : 'Sign Up'}
                                </Text>
                            </TouchableOpacity>

                            {/* Toggle between login and signup */}
                            <View className="flex-row justify-center items-center mt-6">
                                <Text className="text-gray-400">
                                    {isLogin ? "Don't have an account? " : 'Already have an account? '}
                                </Text>
                                <TouchableOpacity onPress={() => setIsLogin(!isLogin)}>
                                    <Text className="text-primary-400 font-semibold">
                                        {isLogin ? 'Sign Up' : 'Sign In'}
                                    </Text>
                                </TouchableOpacity>
                            </View>
                        </View>
                    </View>
                </ScrollView>
            </KeyboardAvoidingView>
        </SafeAreaView>
    );
};

export default AuthScreen;