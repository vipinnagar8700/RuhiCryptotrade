// screens/PortfolioScreen.js
import { Ionicons } from '@expo/vector-icons';
import { useEffect } from 'react';
import {
    FlatList,
    RefreshControl,
    Text,
    TouchableOpacity,
    View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAuth } from '../context/AuthContext';
import { useCrypto } from '../context/CryptoContext';
import { usePortfolio } from '../context/PortfolioContext';

const PortfolioScreen = () => {
    const { user } = useAuth();
    const { cryptoData, refreshData, loading } = useCrypto();
    const {
        holdings,
        transactions,
        totalValue,
        totalGainLoss,
        totalGainLossPercent,
        calculatePortfolioValue,
    } = usePortfolio();

    useEffect(() => {
        if (cryptoData.length > 0) {
            calculatePortfolioValue(cryptoData);
        }
    }, [cryptoData, holdings]);

    const formatPrice = (price) => {
        return new Intl.NumberFormat('en-US', {
            style: 'currency',
            currency: 'USD',
            minimumFractionDigits: 2,
            maximumFractionDigits: price < 1 ? 6 : 2,
        }).format(price);
    };

    const formatPercent = (percent) => {
        return `${percent >= 0 ? '+' : ''}${percent.toFixed(2)}%`;
    };

    const getHoldingsWithCurrentData = () => {
        return Object.entries(holdings).map(([cryptoId, holding]) => {
            const crypto = cryptoData.find(c => c.id === cryptoId);
            if (!crypto) return null;

            const currentValue = holding.amount * crypto.current_price;
            const cost = holding.amount * holding.averagePrice;
            const gainLoss = currentValue - cost;
            const gainLossPercent = (gainLoss / cost) * 100;

            return {
                ...crypto,
                holding,
                currentValue,
                cost,
                gainLoss,
                gainLossPercent,
            };
        }).filter(Boolean);
    };

    const renderHoldingItem = ({ item }) => {
        const isPositive = item.gainLoss >= 0;

        return (
            <View className="bg-gray-800 mx-4 mb-3 rounded-xl p-4 border border-gray-700">
                <View className="flex-row items-center justify-between mb-3">
                    <View className="flex-row items-center">
                        <View className="w-12 h-12 bg-gray-700 rounded-full items-center justify-center mr-3">
                            <Text className="text-white font-bold text-lg">
                                {item.symbol.charAt(0)}
                            </Text>
                        </View>
                        <View>
                            <Text className="text-white font-semibold text-lg">
                                {item.symbol.toUpperCase()}
                            </Text>
                            <Text className="text-gray-400 text-sm">{item.name}</Text>
                        </View>
                    </View>

                    <View className="items-end">
                        <Text className="text-white font-semibold text-lg">
                            {formatPrice(item.currentValue)}
                        </Text>
                        <View className={`flex-row items-center px-2 py-1 rounded ${isPositive ? 'bg-green-500/20' : 'bg-red-500/20'
                            }`}>
                            <Ionicons
                                name={isPositive ? 'trending-up' : 'trending-down'}
                                size={14}
                                color={isPositive ? '#10b981' : '#ef4444'}
                            />
                            <Text className={`ml-1 text-sm font-medium ${isPositive ? 'text-green-400' : 'text-red-400'
                                }`}>
                                {formatPercent(item.gainLossPercent)}
                            </Text>
                        </View>
                    </View>
                </View>

                <View className="border-t border-gray-700 pt-3">
                    <View className="flex-row justify-between mb-1">
                        <Text className="text-gray-400 text-sm">Holdings</Text>
                        <Text className="text-white text-sm">
                            {item.holding.amount.toFixed(8)} {item.symbol.toUpperCase()}
                        </Text>
                    </View>
                    <View className="flex-row justify-between mb-1">
                        <Text className="text-gray-400 text-sm">Avg. Price</Text>
                        <Text className="text-white text-sm">
                            {formatPrice(item.holding.averagePrice)}
                        </Text>
                    </View>
                    <View className="flex-row justify-between">
                        <Text className="text-gray-400 text-sm">P&L</Text>
                        <Text className={`text-sm font-medium ${isPositive ? 'text-green-400' : 'text-red-400'
                            }`}>
                            {formatPrice(item.gainLoss)}
                        </Text>
                    </View>
                </View>
            </View>
        );
    };

    const renderTransactionItem = ({ item }) => {
        const crypto = cryptoData.find(c => c.id === item.cryptoId);
        const isBuy = item.type === 'buy';

        return (
            <View className="bg-gray-800 mx-4 mb-3 rounded-xl p-4 border border-gray-700">
                <View className="flex-row items-center justify-between">
                    <View className="flex-row items-center">
                        <View className={`w-10 h-10 rounded-full items-center justify-center mr-3 ${isBuy ? 'bg-green-500/20' : 'bg-red-500/20'
                            }`}>
                            <Ionicons
                                name={isBuy ? 'arrow-down' : 'arrow-up'}
                                size={20}
                                color={isBuy ? '#10b981' : '#ef4444'}
                            />
                        </View>
                        <View>
                            <Text className="text-white font-semibold">
                                {isBuy ? 'Bought' : 'Sold'} {crypto?.symbol?.toUpperCase() || item.cryptoId}
                            </Text>
                            <Text className="text-gray-400 text-sm">
                                {new Date(item.timestamp).toLocaleDateString()}
                            </Text>
                        </View>
                    </View>

                    <View className="items-end">
                        <Text className="text-white font-semibold">
                            {item.amount.toFixed(8)}
                        </Text>
                        <Text className="text-gray-400 text-sm">
                            @ {formatPrice(item.price)}
                        </Text>
                    </View>
                </View>
            </View>
        );
    };

    const portfolioHoldings = getHoldingsWithCurrentData();
    const hasHoldings = portfolioHoldings.length > 0;
    const isGainPositive = totalGainLoss >= 0;

    return (
        <SafeAreaView className="flex-1 bg-gray-900">
            <View className="p-4">
                {/* Portfolio Summary */}
                <View className="bg-gradient-to-r from-primary-600 to-primary-700 rounded-xl p-6 mb-6">
                    <Text className="text-white/80 text-sm mb-1">Total Portfolio Value</Text>
                    <Text className="text-white text-3xl font-bold mb-2">
                        {formatPrice(totalValue)}
                    </Text>

                    {hasHoldings && (
                        <View className="flex-row items-center">
                            <View className={`flex-row items-center px-3 py-1 rounded-full ${isGainPositive ? 'bg-green-500/20' : 'bg-red-500/20'
                                }`}>
                                <Ionicons
                                    name={isGainPositive ? 'trending-up' : 'trending-down'}
                                    size={16}
                                    color={isGainPositive ? '#10b981' : '#ef4444'}
                                />
                                <Text className={`ml-1 font-medium ${isGainPositive ? 'text-green-400' : 'text-red-400'
                                    }`}>
                                    {formatPrice(Math.abs(totalGainLoss))} ({formatPercent(totalGainLossPercent)})
                                </Text>
                            </View>
                        </View>
                    )}

                    <View className="flex-row justify-between mt-4 pt-4 border-t border-white/20">
                        <View>
                            <Text className="text-white/80 text-sm">Available Balance</Text>
                            <Text className="text-white text-lg font-semibold">
                                {formatPrice(user?.balance || 0)}
                            </Text>
                        </View>
                        <View className="items-end">
                            <Text className="text-white/80 text-sm">Total Assets</Text>
                            <Text className="text-white text-lg font-semibold">
                                {formatPrice(totalValue + (user?.balance || 0))}
                            </Text>
                        </View>
                    </View>
                </View>

                {/* Tab Navigation */}
                <View className="flex-row mb-4">
                    <View className="flex-1 bg-gray-800 rounded-xl p-1 flex-row">
                        <TouchableOpacity className="flex-1 bg-primary-500 py-3 rounded-xl">
                            <Text className="text-white text-center font-semibold">Holdings</Text>
                        </TouchableOpacity>
                        <TouchableOpacity className="flex-1 py-3 rounded-xl">
                            <Text className="text-gray-400 text-center font-semibold">History</Text>
                        </TouchableOpacity>
                    </View>
                </View>
            </View>

            {/* Holdings List */}
            {hasHoldings ? (
                <FlatList
                    data={portfolioHoldings}
                    renderItem={renderHoldingItem}
                    keyExtractor={(item) => item.id}
                    refreshControl={
                        <RefreshControl
                            refreshing={loading}
                            onRefresh={refreshData}
                            tintColor="#3b82f6"
                            colors={['#3b82f6']}
                        />
                    }
                    showsVerticalScrollIndicator={false}
                    contentContainerStyle={{ paddingBottom: 20 }}
                />
            ) : (
                <View className="flex-1 justify-center items-center px-4">
                    <View className="w-24 h-24 bg-gray-700 rounded-full items-center justify-center mb-6">
                        <Ionicons name="pie-chart-outline" size={48} color="#6b7280" />
                    </View>
                    <Text className="text-white text-xl font-semibold mb-2">
                        No Holdings Yet
                    </Text>
                    <Text className="text-gray-400 text-center mb-8">
                        Start building your crypto portfolio by buying your first cryptocurrency
                    </Text>
                    <TouchableOpacity className="bg-primary-500 px-8 py-3 rounded-xl">
                        <Text className="text-white font-semibold">Explore Markets</Text>
                    </TouchableOpacity>
                </View>
            )}
        </SafeAreaView>
    );
};

export default PortfolioScreen;