// components/dashboard/TradingModal.js
import { useState } from 'react';
import {
    Alert,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from 'react-native';
import Modal from 'react-native-modal';
import { useAuth } from '../../context/AuthContext';
import { usePortfolio } from '../../context/PortfolioContext';

const TradingModal = ({ visible, onClose, crypto }) => {
    const { user } = useAuth();
    const { buyAsset, sellAsset, holdings } = usePortfolio();
    const [tradeType, setTradeType] = useState('buy');
    const [amount, setAmount] = useState('');
    const [loading, setLoading] = useState(false);

    const currentHolding = holdings[crypto?.id]?.amount || 0;
    const totalCost = parseFloat(amount || 0) * crypto?.current_price || 0;
    const totalReceived = parseFloat(amount || 0) * crypto?.current_price || 0;

    const formatPrice = (price) => {
        return new Intl.NumberFormat('en-US', {
            style: 'currency',
            currency: 'USD',
            minimumFractionDigits: 2,
            maximumFractionDigits: price < 1 ? 6 : 2,
        }).format(price);
    };

    const handleTrade = async () => {
        if (!amount || parseFloat(amount) <= 0) {
            Alert.alert('Error', 'Please enter a valid amount');
            return;
        }

        setLoading(true);
        try {
            let result;
            const tradeAmount = parseFloat(amount);

            if (tradeType === 'buy') {
                result = await buyAsset(crypto.id, tradeAmount, crypto.current_price);
            } else {
                result = await sellAsset(crypto.id, tradeAmount, crypto.current_price);
            }

            if (result.success) {
                Alert.alert(
                    'Success',
                    `Successfully ${tradeType === 'buy' ? 'bought' : 'sold'} ${amount} ${crypto.symbol.toUpperCase()}`,
                    [{ text: 'OK', onPress: onClose }]
                );
                setAmount('');
            } else {
                Alert.alert('Error', result.error);
            }
        } catch (error) {
            Alert.alert('Error', 'Something went wrong');
        }
        setLoading(false);
    };

    const handleMaxAmount = () => {
        if (tradeType === 'buy') {
            // Calculate max amount user can buy with current balance
            const maxAmount = user.balance / crypto.current_price;
            setAmount(maxAmount.toFixed(8));
        } else {
            // Set to current holding amount
            setAmount(currentHolding.toString());
        }
    };

    const isTradeValid = () => {
        const tradeAmount = parseFloat(amount || 0);
        if (tradeAmount <= 0) return false;

        if (tradeType === 'buy') {
            return totalCost <= user.balance;
        } else {
            return tradeAmount <= currentHolding;
        }
    };

    return (
        <Modal
            isVisible={visible}
            onBackdropPress={onClose}
            onSwipeComplete={onClose}
            swipeDirection={['down']}
            style={{ justifyContent: 'flex-end', margin: 0 }}
            propagateSwipe
        >
            <View className="bg-gray-800 rounded-t-3xl p-6 max-h-4/5">
                {/* Header */}
                <View className="items-center mb-6">
                    <View className="w-12 h-1 bg-gray-600 rounded-full mb-4" />
                    <View className="flex-row items-center">
                        <View className="w-10 h-10 bg-gray-700 rounded-full items-center justify-center mr-3">
                            <Text className="text-white font-bold">
                                {crypto?.symbol?.charAt(0)}
                            </Text>
                        </View>
                        <View>
                            <Text className="text-white text-xl font-bold">
                                {crypto?.symbol?.toUpperCase()}
                            </Text>
                            <Text className="text-gray-400">{crypto?.name}</Text>
                        </View>
                    </View>
                    <Text className="text-white text-2xl font-bold mt-2">
                        {formatPrice(crypto?.current_price || 0)}
                    </Text>
                </View>

                {/* Trade Type Selector */}
                <View className="flex-row mb-6 bg-gray-700 rounded-xl p-1">
                    <TouchableOpacity
                        onPress={() => setTradeType('buy')}
                        className={`flex-1 py-3 rounded-xl ${tradeType === 'buy' ? 'bg-green-500' : 'bg-transparent'
                            }`}
                    >
                        <Text
                            className={`text-center font-semibold ${tradeType === 'buy' ? 'text-white' : 'text-gray-300'
                                }`}
                        >
                            Buy
                        </Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                        onPress={() => setTradeType('sell')}
                        className={`flex-1 py-3 rounded-xl ${tradeType === 'sell' ? 'bg-red-500' : 'bg-transparent'
                            }`}
                    >
                        <Text
                            className={`text-center font-semibold ${tradeType === 'sell' ? 'text-white' : 'text-gray-300'
                                }`}
                        >
                            Sell
                        </Text>
                    </TouchableOpacity>
                </View>

                {/* Amount Input */}
                <View className="mb-4">
                    <View className="flex-row justify-between items-center mb-2">
                        <Text className="text-gray-300 font-medium">Amount</Text>
                        <TouchableOpacity onPress={handleMaxAmount}>
                            <Text className="text-primary-400 text-sm">MAX</Text>
                        </TouchableOpacity>
                    </View>
                    <View className="bg-gray-700 rounded-xl p-4 flex-row items-center">
                        <TextInput
                            className="flex-1 text-white text-lg"
                            placeholder="0.00"
                            placeholderTextColor="#6b7280"
                            value={amount}
                            onChangeText={setAmount}
                            keyboardType="numeric"
                        />
                        <Text className="text-gray-400 ml-2">
                            {crypto?.symbol?.toUpperCase()}
                        </Text>
                    </View>
                </View>

                {/* Summary */}
                <View className="bg-gray-700 rounded-xl p-4 mb-6">
                    <View className="flex-row justify-between mb-2">
                        <Text className="text-gray-300">Price per coin</Text>
                        <Text className="text-white">
                            {formatPrice(crypto?.current_price || 0)}
                        </Text>
                    </View>

                    {tradeType === 'buy' ? (
                        <>
                            <View className="flex-row justify-between mb-2">
                                <Text className="text-gray-300">Total cost</Text>
                                <Text className="text-white font-semibold">
                                    {formatPrice(totalCost)}
                                </Text>
                            </View>
                            <View className="flex-row justify-between">
                                <Text className="text-gray-300">Available balance</Text>
                                <Text className="text-white">
                                    {formatPrice(user?.balance || 0)}
                                </Text>
                            </View>
                        </>
                    ) : (
                        <>
                            <View className="flex-row justify-between mb-2">
                                <Text className="text-gray-300">Total received</Text>
                                <Text className="text-white font-semibold">
                                    {formatPrice(totalReceived)}
                                </Text>
                            </View>
                            <View className="flex-row justify-between">
                                <Text className="text-gray-300">Your holdings</Text>
                                <Text className="text-white">
                                    {currentHolding.toFixed(8)} {crypto?.symbol?.toUpperCase()}
                                </Text>
                            </View>
                        </>
                    )}
                </View>

                {/* Action Buttons */}
                <View className="flex-row space-x-3">
                    <TouchableOpacity
                        onPress={onClose}
                        className="flex-1 bg-gray-600 py-4 rounded-xl"
                    >
                        <Text className="text-white text-center font-semibold">Cancel</Text>
                    </TouchableOpacity>

                    <TouchableOpacity
                        onPress={handleTrade}
                        disabled={!isTradeValid() || loading}
                        className={`flex-1 py-4 rounded-xl ${tradeType === 'buy' ? 'bg-green-500' : 'bg-red-500'
                            } ${(!isTradeValid() || loading) ? 'opacity-50' : ''}`}
                    >
                        <Text className="text-white text-center font-semibold">
                            {loading ? 'Processing...' : `${tradeType === 'buy' ? 'Buy' : 'Sell'} ${crypto?.symbol?.toUpperCase()}`}
                        </Text>
                    </TouchableOpacity>
                </View>

                {/* Validation Messages */}
                {amount && !isTradeValid() && (
                    <View className="mt-3 p-3 bg-red-500/20 rounded-xl">
                        <Text className="text-red-400 text-sm text-center">
                            {tradeType === 'buy'
                                ? 'Insufficient balance'
                                : 'Amount exceeds your holdings'}
                        </Text>
                    </View>
                )}
            </View>
        </Modal>
    );
};

export default TradingModal;