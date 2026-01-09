// App.js
import { NavigationContainer } from '@react-navigation/native';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { AuthProvider } from './context/AuthContext';
import { CryptoProvider } from './context/CryptoContext';
import { PortfolioProvider } from './context/PortfolioContext';
import './global.css';
import AppNavigator from './navigation/AppNavigator';

export default function App() {
    return (
        <SafeAreaProvider>
            <AuthProvider>
                <CryptoProvider>
                    <PortfolioProvider>
                        <NavigationContainer>
                            <StatusBar style="light" backgroundColor="#1e3a8a" />
                            <AppNavigator />
                        </NavigationContainer>
                    </PortfolioProvider>
                </CryptoProvider>
            </AuthProvider>
        </SafeAreaProvider>
    );
}