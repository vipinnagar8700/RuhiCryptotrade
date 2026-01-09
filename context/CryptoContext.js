// context/CryptoContext.js
import { createContext, useContext, useEffect, useReducer } from 'react';

const CryptoContext = createContext();

const initialState = {
    cryptoData: [],
    loading: false,
    error: null,
    lastUpdated: null,
};

// Mock data for demo - replace with real API
const mockCryptoData = [
    {
        id: 'bitcoin',
        name: 'Bitcoin',
        symbol: 'BTC',
        image: 'https://assets.coingecko.com/coins/images/1/small/bitcoin.png',
        current_price: 43250.50,
        market_cap: 845623784324,
        price_change_percentage_24h: 2.45,
        total_volume: 28500000000,
        circulating_supply: 19654812,
        max_supply: 21000000,
    },
    {
        id: 'ethereum',
        name: 'Ethereum',
        symbol: 'ETH',
        image: 'https://assets.coingecko.com/coins/images/279/small/ethereum.png',
        current_price: 2650.75,
        market_cap: 318723894823,
        price_change_percentage_24h: -1.23,
        total_volume: 15200000000,
        circulating_supply: 120271312,
        max_supply: null,
    },
    {
        id: 'cardano',
        name: 'Cardano',
        symbol: 'ADA',
        image: 'https://assets.coingecko.com/coins/images/975/small/cardano.png',
        current_price: 0.485,
        market_cap: 17234567890,
        price_change_percentage_24h: 5.67,
        total_volume: 1800000000,
        circulating_supply: 35562632412,
        max_supply: 45000000000,
    },
    {
        id: 'solana',
        name: 'Solana',
        symbol: 'SOL',
        image: 'https://assets.coingecko.com/coins/images/4128/small/solana.png',
        current_price: 98.32,
        market_cap: 42345678901,
        price_change_percentage_24h: 3.21,
        total_volume: 2100000000,
        circulating_supply: 431234567,
        max_supply: null,
    },
    {
        id: 'polkadot',
        name: 'Polkadot',
        symbol: 'DOT',
        image: 'https://assets.coingecko.com/coins/images/12171/small/polkadot.png',
        current_price: 7.45,
        market_cap: 9876543210,
        price_change_percentage_24h: -2.89,
        total_volume: 890000000,
        circulating_supply: 1326001234,
        max_supply: null,
    },
];

const cryptoReducer = (state, action) => {
    switch (action.type) {
        case 'SET_LOADING':
            return { ...state, loading: action.payload };
        case 'SET_CRYPTO_DATA':
            return {
                ...state,
                cryptoData: action.payload,
                loading: false,
                error: null,
                lastUpdated: new Date(),
            };
        case 'SET_ERROR':
            return {
                ...state,
                error: action.payload,
                loading: false,
            };
        case 'UPDATE_CRYPTO_PRICE':
            return {
                ...state,
                cryptoData: state.cryptoData.map(crypto =>
                    crypto.id === action.payload.id
                        ? { ...crypto, ...action.payload.data }
                        : crypto
                ),
            };
        default:
            return state;
    }
};

export const CryptoProvider = ({ children }) => {
    const [state, dispatch] = useReducer(cryptoReducer, initialState);

    useEffect(() => {
        fetchCryptoData();
        // Update prices every 30 seconds
        const interval = setInterval(fetchCryptoData, 30000);
        return () => clearInterval(interval);
    }, []);

    const fetchCryptoData = async () => {
        try {
            dispatch({ type: 'SET_LOADING', payload: true });

            // Simulate API call delay
            await new Promise(resolve => setTimeout(resolve, 1000));

            // Simulate price fluctuations for demo
            const updatedData = mockCryptoData.map(crypto => ({
                ...crypto,
                current_price: crypto.current_price * (0.98 + Math.random() * 0.04),
                price_change_percentage_24h: (Math.random() - 0.5) * 10,
            }));

            dispatch({ type: 'SET_CRYPTO_DATA', payload: updatedData });
        } catch (error) {
            dispatch({ type: 'SET_ERROR', payload: error.message });
        }
    };

    const getCryptoById = (id) => {
        return state.cryptoData.find(crypto => crypto.id === id);
    };

    const refreshData = () => {
        fetchCryptoData();
    };

    return (
        <CryptoContext.Provider
            value={{
                ...state,
                fetchCryptoData,
                getCryptoById,
                refreshData,
            }}
        >
            {children}
        </CryptoContext.Provider>
    );
};

export const useCrypto = () => {
    const context = useContext(CryptoContext);
    if (!context) {
        throw new Error('useCrypto must be used within a CryptoProvider');
    }
    return context;
};