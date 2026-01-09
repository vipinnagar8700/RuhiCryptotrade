// context/PortfolioContext.js
import AsyncStorage from '@react-native-async-storage/async-storage';
import { createContext, useContext, useEffect, useReducer } from 'react';
import { useAuth } from './AuthContext';

const PortfolioContext = createContext();

const initialState = {
    holdings: {},
    transactions: [],
    totalValue: 0,
    totalGainLoss: 0,
    totalGainLossPercent: 0,
    loading: false,
};

const portfolioReducer = (state, action) => {
    switch (action.type) {
        case 'SET_LOADING':
            return { ...state, loading: action.payload };
        case 'SET_PORTFOLIO_DATA':
            return { ...state, ...action.payload, loading: false };
        case 'ADD_HOLDING':
            return {
                ...state,
                holdings: {
                    ...state.holdings,
                    [action.payload.cryptoId]: {
                        ...state.holdings[action.payload.cryptoId],
                        amount: (state.holdings[action.payload.cryptoId]?.amount || 0) + action.payload.amount,
                        averagePrice: calculateAveragePrice(
                            state.holdings[action.payload.cryptoId],
                            action.payload
                        ),
                    },
                },
            };
        case 'REMOVE_HOLDING':
            const updatedHoldings = { ...state.holdings };
            if (updatedHoldings[action.payload.cryptoId]) {
                updatedHoldings[action.payload.cryptoId].amount -= action.payload.amount;
                if (updatedHoldings[action.payload.cryptoId].amount <= 0) {
                    delete updatedHoldings[action.payload.cryptoId];
                }
            }
            return { ...state, holdings: updatedHoldings };
        case 'ADD_TRANSACTION':
            return {
                ...state,
                transactions: [action.payload, ...state.transactions],
            };
        case 'UPDATE_PORTFOLIO_VALUES':
            return {
                ...state,
                totalValue: action.payload.totalValue,
                totalGainLoss: action.payload.totalGainLoss,
                totalGainLossPercent: action.payload.totalGainLossPercent,
            };
        default:
            return state;
    }
};

const calculateAveragePrice = (existingHolding, newTransaction) => {
    if (!existingHolding || existingHolding.amount === 0) {
        return newTransaction.price;
    }

    const totalCost = (existingHolding.amount * existingHolding.averagePrice) +
        (newTransaction.amount * newTransaction.price);
    const totalAmount = existingHolding.amount + newTransaction.amount;

    return totalCost / totalAmount;
};

export const PortfolioProvider = ({ children }) => {
    const [state, dispatch] = useReducer(portfolioReducer, initialState);
    const { user, updateUser } = useAuth();

    useEffect(() => {
        if (user) {
            loadPortfolioData();
        }
    }, [user]);

    const loadPortfolioData = async () => {
        try {
            dispatch({ type: 'SET_LOADING', payload: true });
            const portfolioData = await AsyncStorage.getItem(`portfolio_${user.id}`);
            if (portfolioData) {
                const parsed = JSON.parse(portfolioData);
                dispatch({ type: 'SET_PORTFOLIO_DATA', payload: parsed });
            } else {
                dispatch({ type: 'SET_LOADING', payload: false });
            }
        } catch (error) {
            console.error('Error loading portfolio:', error);
            dispatch({ type: 'SET_LOADING', payload: false });
        }
    };

    const savePortfolioData = async (data) => {
        try {
            await AsyncStorage.setItem(`portfolio_${user.id}`, JSON.stringify(data));
        } catch (error) {
            console.error('Error saving portfolio:', error);
        }
    };

    const buyAsset = async (cryptoId, amount, price) => {
        try {
            const totalCost = amount * price;

            if (user.balance < totalCost) {
                throw new Error('Insufficient balance');
            }

            // Update user balance
            const newBalance = user.balance - totalCost;
            await updateUser({ balance: newBalance });

            // Add to holdings
            dispatch({
                type: 'ADD_HOLDING',
                payload: { cryptoId, amount, price }
            });

            // Add transaction
            const transaction = {
                id: Date.now(),
                type: 'buy',
                cryptoId,
                amount,
                price,
                total: totalCost,
                timestamp: new Date(),
            };

            dispatch({ type: 'ADD_TRANSACTION', payload: transaction });

            // Save to storage
            const newPortfolio = {
                ...state,
                holdings: {
                    ...state.holdings,
                    [cryptoId]: {
                        ...state.holdings[cryptoId],
                        amount: (state.holdings[cryptoId]?.amount || 0) + amount,
                        averagePrice: calculateAveragePrice(state.holdings[cryptoId], { amount, price }),
                    },
                },
                transactions: [transaction, ...state.transactions],
            };

            await savePortfolioData(newPortfolio);

            return { success: true };
        } catch (error) {
            return { success: false, error: error.message };
        }
    };

    const sellAsset = async (cryptoId, amount, price) => {
        try {
            const holding = state.holdings[cryptoId];

            if (!holding || holding.amount < amount) {
                throw new Error('Insufficient holdings');
            }

            const totalReceived = amount * price;

            // Update user balance
            const newBalance = user.balance + totalReceived;
            await updateUser({ balance: newBalance });

            // Remove from holdings
            dispatch({
                type: 'REMOVE_HOLDING',
                payload: { cryptoId, amount }
            });

            // Add transaction
            const transaction = {
                id: Date.now(),
                type: 'sell',
                cryptoId,
                amount,
                price,
                total: totalReceived,
                timestamp: new Date(),
            };

            dispatch({ type: 'ADD_TRANSACTION', payload: transaction });

            // Save to storage
            const updatedHoldings = { ...state.holdings };
            updatedHoldings[cryptoId].amount -= amount;
            if (updatedHoldings[cryptoId].amount <= 0) {
                delete updatedHoldings[cryptoId];
            }

            const newPortfolio = {
                ...state,
                holdings: updatedHoldings,
                transactions: [transaction, ...state.transactions],
            };

            await savePortfolioData(newPortfolio);

            return { success: true };
        } catch (error) {
            return { success: false, error: error.message };
        }
    };

    const calculatePortfolioValue = (cryptoData) => {
        let totalValue = 0;
        let totalCost = 0;

        Object.entries(state.holdings).forEach(([cryptoId, holding]) => {
            const crypto = cryptoData.find(c => c.id === cryptoId);
            if (crypto) {
                const currentValue = holding.amount * crypto.current_price;
                const cost = holding.amount * holding.averagePrice;
                totalValue += currentValue;
                totalCost += cost;
            }
        });

        const totalGainLoss = totalValue - totalCost;
        const totalGainLossPercent = totalCost > 0 ? (totalGainLoss / totalCost) * 100 : 0;

        dispatch({
            type: 'UPDATE_PORTFOLIO_VALUES',
            payload: { totalValue, totalGainLoss, totalGainLossPercent },
        });
    };

    return (
        <PortfolioContext.Provider
            value={{
                ...state,
                buyAsset,
                sellAsset,
                calculatePortfolioValue,
                loadPortfolioData,
            }}
        >
            {children}
        </PortfolioContext.Provider>
    );
};

export const usePortfolio = () => {
    const context = useContext(PortfolioContext);
    if (!context) {
        throw new Error('usePortfolio must be used within a PortfolioProvider');
    }
    return context;
};