// context/AuthContext.js
import AsyncStorage from '@react-native-async-storage/async-storage';
import { createContext, useContext, useEffect, useReducer } from 'react';

const AuthContext = createContext();

const initialState = {
    user: null,
    isLoading: true,
    isAuthenticated: false,
};

const authReducer = (state, action) => {
    switch (action.type) {
        case 'SET_LOADING':
            return { ...state, isLoading: action.payload };
        case 'LOGIN_SUCCESS':
            return {
                ...state,
                user: action.payload,
                isAuthenticated: true,
                isLoading: false,
            };
        case 'LOGOUT':
            return {
                ...state,
                user: null,
                isAuthenticated: false,
                isLoading: false,
            };
        case 'SET_USER':
            return {
                ...state,
                user: action.payload,
                isAuthenticated: !!action.payload,
                isLoading: false,
            };
        default:
            return state;
    }
};

export const AuthProvider = ({ children }) => {
    const [state, dispatch] = useReducer(authReducer, initialState);

    useEffect(() => {
        checkUserAuth();
    }, []);

    const checkUserAuth = async () => {
        try {
            const userData = await AsyncStorage.getItem('user');
            if (userData) {
                const user = JSON.parse(userData);
                dispatch({ type: 'SET_USER', payload: user });
            } else {
                dispatch({ type: 'SET_LOADING', payload: false });
            }
        } catch (error) {
            console.error('Error checking auth:', error);
            dispatch({ type: 'SET_LOADING', payload: false });
        }
    };

    const login = async (email, password) => {
        try {
            // Simulate API call
            if (email && password) {
                const user = {
                    id: Date.now(),
                    email,
                    name: email.split('@')[0],
                    balance: 10000,
                };

                await AsyncStorage.setItem('user', JSON.stringify(user));
                dispatch({ type: 'LOGIN_SUCCESS', payload: user });
                return { success: true };
            }
            return { success: false, error: 'Invalid credentials' };
        } catch (error) {
            return { success: false, error: error.message };
        }
    };

    const signup = async (email, password, name) => {
        try {
            // Simulate API call
            if (email && password && name) {
                const user = {
                    id: Date.now(),
                    email,
                    name,
                    balance: 10000,
                };

                await AsyncStorage.setItem('user', JSON.stringify(user));
                dispatch({ type: 'LOGIN_SUCCESS', payload: user });
                return { success: true };
            }
            return { success: false, error: 'Please fill all fields' };
        } catch (error) {
            return { success: false, error: error.message };
        }
    };

    const logout = async () => {
        try {
            await AsyncStorage.removeItem('user');
            dispatch({ type: 'LOGOUT' });
        } catch (error) {
            console.error('Logout error:', error);
        }
    };

    const updateUser = async (userData) => {
        try {
            const updatedUser = { ...state.user, ...userData };
            await AsyncStorage.setItem('user', JSON.stringify(updatedUser));
            dispatch({ type: 'SET_USER', payload: updatedUser });
        } catch (error) {
            console.error('Update user error:', error);
        }
    };

    return (
        <AuthContext.Provider
            value={{
                ...state,
                login,
                signup,
                logout,
                updateUser,
            }}
        >
            {children}
        </AuthContext.Provider>
    );
};

export const useAuth = () => {
    const context = useContext(AuthContext);
    if (!context) {
        throw new Error('useAuth must be used within an AuthProvider');
    }
    return context;
};