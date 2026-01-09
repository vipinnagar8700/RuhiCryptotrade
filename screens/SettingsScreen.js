// screens/SettingsScreen.js
import { Ionicons } from '@expo/vector-icons';
import { useState } from 'react';
import {
    Alert,
    ScrollView,
    Switch,
    Text,
    TouchableOpacity,
    View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAuth } from '../context/AuthContext';

const SettingsScreen = () => {
    const { user, logout } = useAuth();
    const [notifications, setNotifications] = useState(true);
    const [priceAlerts, setPriceAlerts] = useState(true);
    const [biometrics, setBiometrics] = useState(false);
    const [darkMode, setDarkMode] = useState(true);

    const handleLogout = () => {
        Alert.alert(
            'Logout',
            'Are you sure you want to logout?',
            [
                { text: 'Cancel', style: 'cancel' },
                {
                    text: 'Logout',
                    style: 'destructive',
                    onPress: logout
                },
            ]
        );
    };

    const formatPrice = (price) => {
        return new Intl.NumberFormat('en-US', {
            style: 'currency',
            currency: 'USD',
            minimumFractionDigits: 2,
            maximumFractionDigits: 2,
        }).format(price);
    };

    const SettingItem = ({ icon, title, subtitle, onPress, rightComponent, showArrow = true }) => (
        <TouchableOpacity
            onPress={onPress}
            disabled={!onPress}
            className="bg-gray-800 mx-4 mb-3 rounded-xl p-4 flex-row items-center"
        >
            <View className="w-10 h-10 bg-gray-700 rounded-xl items-center justify-center mr-4">
                <Ionicons name={icon} size={20} color="#3b82f6" />
            </View>

            <View className="flex-1">
                <Text className="text-white font-semibold text-lg">{title}</Text>
                {subtitle && (
                    <Text className="text-gray-400 text-sm mt-1">{subtitle}</Text>
                )}
            </View>

            {rightComponent || (showArrow && (
                <Ionicons name="chevron-forward" size={20} color="#6b7280" />
            ))}
        </TouchableOpacity>
    );

    const ToggleItem = ({ icon, title, subtitle, value, onValueChange }) => (
        <SettingItem
            icon={icon}
            title={title}
            subtitle={subtitle}
            rightComponent={
                <Switch
                    value={value}
                    onValueChange={onValueChange}
                    trackColor={{ false: '#374151', true: '#3b82f6' }}
                    thumbColor={value ? '#ffffff' : '#9ca3af'}
                />
            }
            showArrow={false}
        />
    );

    return (
        <SafeAreaView className="flex-1 bg-gray-900">
            <ScrollView showsVerticalScrollIndicator={false}>
                <View className="p-4">
                    <Text className="text-white text-2xl font-bold mb-6">Settings</Text>

                    {/* Profile Section */}
                    <View className="bg-gradient-to-r from-primary-600 to-primary-700 rounded-xl p-6 mb-6">
                        <View className="flex-row items-center">
                            <View className="w-16 h-16 bg-white/20 rounded-full items-center justify-center mr-4">
                                <Text className="text-white text-2xl font-bold">
                                    {user?.name?.charAt(0)?.toUpperCase() || 'U'}
                                </Text>
                            </View>
                            <View className="flex-1">
                                <Text className="text-white text-xl font-bold capitalize">
                                    {user?.name}
                                </Text>
                                <Text className="text-white/80 text-sm">{user?.email}</Text>
                                <Text className="text-white/90 text-lg mt-2">
                                    Balance: {formatPrice(user?.balance || 0)}
                                </Text>
                            </View>
                        </View>
                    </View>

                    {/* Account Settings */}
                    <View className="mb-6">
                        <Text className="text-gray-300 font-semibold text-lg mb-4 px-4">
                            Account
                        </Text>

                        <SettingItem
                            icon="person-circle-outline"
                            title="Profile"
                            subtitle="Edit your personal information"
                            onPress={() => Alert.alert('Profile', 'Profile editing coming soon!')}
                        />

                        <SettingItem
                            icon="card-outline"
                            title="Payment Methods"
                            subtitle="Manage your cards and bank accounts"
                            onPress={() => Alert.alert('Payment', 'Payment methods coming soon!')}
                        />

                        <SettingItem
                            icon="shield-checkmark-outline"
                            title="Security"
                            subtitle="Password, 2FA, and security settings"
                            onPress={() => Alert.alert('Security', 'Security settings coming soon!')}
                        />
                    </View>

                    {/* App Settings */}
                    <View className="mb-6">
                        <Text className="text-gray-300 font-semibold text-lg mb-4 px-4">
                            Preferences
                        </Text>

                        <ToggleItem
                            icon="notifications-outline"
                            title="Push Notifications"
                            subtitle="Receive important updates and news"
                            value={notifications}
                            onValueChange={setNotifications}
                        />

                        <ToggleItem
                            icon="alarm-outline"
                            title="Price Alerts"
                            subtitle="Get notified about price changes"
                            value={priceAlerts}
                            onValueChange={setPriceAlerts}
                        />

                        <ToggleItem
                            icon="finger-print-outline"
                            title="Biometric Login"
                            subtitle="Use fingerprint or face ID to login"
                            value={biometrics}
                            onValueChange={setBiometrics}
                        />

                        <ToggleItem
                            icon="moon-outline"
                            title="Dark Mode"
                            subtitle="Use dark theme (currently enabled)"
                            value={darkMode}
                            onValueChange={setDarkMode}
                        />
                    </View>

                    {/* App Info */}
                    <View className="mb-6">
                        <Text className="text-gray-300 font-semibold text-lg mb-4 px-4">
                            Support
                        </Text>

                        <SettingItem
                            icon="help-circle-outline"
                            title="Help Center"
                            subtitle="Get help with your account"
                            onPress={() => Alert.alert('Help', 'Help center coming soon!')}
                        />
                    </View>
                </View>
            </ScrollView>
        </SafeAreaView>
    )
}


export default SettingsScreen;