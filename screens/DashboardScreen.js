// screens/DashboardScreen.js
import { Ionicons } from '@expo/vector-icons';
import { useEffect, useState } from 'react';
import {
    FlatList,
    RefreshControl,
    Text,
    TouchableOpacity,
    View
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import TradingModal from '../components/dashboard/TradingModal';
import { useAuth } from '../context/AuthContext';
import { useCrypto } from '../context/CryptoContext';
import { usePortfolio } from '../context/PortfolioContext';

const DashboardScreen = () => {
    const { user } = useAuth();
    const { cryptoData, loading, refreshData, lastUpdated } = useCrypto();
    const { calculatePortfolioValue, totalValue } = usePortfolio();
    const [selectedCrypto, setSelectedCrypto] = useState(null);
    const [modalVisible, setModalVisible] = useState(false);
    const [refreshing, setRefreshing] = useState(false);

    useEffect(() => {
        if (cryptoData.length > 0) {
            calculatePortfolioValue(cryptoData);
        }
    }, [cryptoData]);

    const onRefresh = async () => {
        setRefreshing(true);
        await refreshData();
        setRefreshing(false);
    };

    const formatPrice = (price) => {
        if (price >= 1) {
            return new Intl.NumberFormat('en-US', {
                style: 'currency',
                currency: 'USD',
                minimumFractionDigits: 2,
                maximumFractionDigits: 2,
            }).format(price);
        } else {
            return new Intl.NumberFormat('en-US', {
                style: 'currency',
                currency: 'USD',
                minimumFractionDigits: 6,
                maximumFractionDigits: 6,
            }).format(price);
        }
    };

    const formatMarketCap = (marketCap) => {
        if (marketCap >= 1e12) {
            return `$${(marketCap / 1e12).toFixed(2)}T`;
        } else if (marketCap >= 1e9) {
            return `$${(marketCap / 1e9).toFixed(2)}B`;
        } else if (marketCap >= 1e6) {
            return `$${(marketCap / 1e6).toFixed(2)}M`;
        } else {
            return `$${marketCap.toFixed(0)}`;
        }
    };

    const openTradeModal = (crypto) => {
        setSelectedCrypto(crypto);
        setModalVisible(true);
    };

    const renderCryptoItem = ({ item, index }) => {
        const isPositive = item.price_change_percentage_24h >= 0;

        return (
            <TouchableOpacity
                onPress={() => openTradeModal(item)}
                className="bg-gray-800 mx-4 mb-3 rounded-xl p-4 border border-gray-700"
            >
                <View className="flex-row items-center justify-between">
                    <View className="flex-row items-center flex-1">
                        <View className="w-12 h-12 bg-gray-700 rounded-full items-center justify-center mr-3">
                            <Text className="text-white font-bold text-lg">
                                {item.symbol.charAt(0)}
                            </Text>
                        </View>

                        <View className="flex-1">
                            <Text className="text-white font-semibold text-lg">
                                {item.symbol.toUpperCase()}
                            </Text>
                            <Text className="text-gray-400 text-sm">
                                {item.name}
                            </Text>
                            <Text className="text-gray-400 text-xs">
                                Vol: {formatMarketCap(item.total_volume)}
                            </Text>
                        </View>
                    </View>

                    <View className="items-end">
                        <Text className="text-white font-semibold text-lg">
                            {formatPrice(item.current_price)}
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
                                {Math.abs(item.price_change_percentage_24h).toFixed(2)}%
                            </Text>
                        </View>
                        <Text className="text-gray-400 text-xs mt-1">
                            MCap: {formatMarketCap(item.market_cap)}
                        </Text>
                    </View>
                </View>
            </TouchableOpacity>
        );
    };

    const renderHeader = () => (
        <View className="px-4 pb-4">
            {/* Welcome Section */}
            <View className="bg-gradient-to-r from-primary-600 to-primary-700 rounded-xl p-6 mb-6">
                <View className="flex-row justify-between items-start">
                    <View className="flex-1">
                        <Text className="text-white/80 text-sm">Welcome back,</Text>
                        <Text className="text-white text-2xl font-bold capitalize">
                            {user?.name}
                        </Text>
                        <Text className="text-white/90 text-lg mt-2">
                            Balance: {formatPrice(user?.balance || 0)}
                        </Text>
                        {totalValue > 0 && (
                            <Text className="text-white/90 text-sm mt-1">
                                Portfolio: {formatPrice(totalValue)}
                            </Text>
                        )}
                    </View>
                    <TouchableOpacity
                        onPress={onRefresh}
                        className={`p-2 rounded-full bg-white/20 ${refreshing ? 'opacity-50' : ''}`}
                        disabled={refreshing}
                    >
                        <Ionicons
                            name="refresh"
                            size={20}
                            color="white"
                            style={{ transform: [{ rotate: refreshing ? '180deg' : '0deg' }] }}
                        />
                    </TouchableOpacity>
                </View>
            </View>

            {/* Market Overview */}
            <View className="flex-row justify-between mb-4">
                <Text className="text-white text-xl font-bold">Live Prices</Text>
                {lastUpdated && (
                    <Text className="text-gray-400 text-sm">
                        Updated: {lastUpdated.toLocaleTimeString()}
                    </Text>
                )}
            </View>
        </View>
    );

    return (
        <SafeAreaView className="flex-1 bg-gray-900">
            <FlatList
                data={cryptoData}
                renderItem={renderCryptoItem}
                keyExtractor={(item) => item.id}
                ListHeaderComponent={renderHeader}
                refreshControl={
                    <RefreshControl
                        refreshing={refreshing}
                        onRefresh={onRefresh}
                        tintColor="#3b82f6"
                        colors={['#3b82f6']}
                    />
                }
                showsVerticalScrollIndicator={false}
                contentContainerStyle={{ paddingBottom: 20 }}
            />

            {selectedCrypto && (
                <TradingModal
                    visible={modalVisible}
                    onClose={() => {
                        setModalVisible(false);
                        setSelectedCrypto(null);
                    }}
                    crypto={selectedCrypto}
                />
            )}
        </SafeAreaView>
    );
};

export default DashboardScreen;