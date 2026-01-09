// screens/TradingScreen.js
import { Ionicons } from '@expo/vector-icons';
import { useState } from 'react';
import {
    FlatList,
    RefreshControl,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import TradingModal from '../components/dashboard/TradingModal';
import { useCrypto } from '../context/CryptoContext';
import { usePortfolio } from '../context/PortfolioContext';

const TradingScreen = () => {
    const { cryptoData, loading, refreshData } = useCrypto();
    const { holdings } = usePortfolio();
    const [selectedCrypto, setSelectedCrypto] = useState(null);
    const [modalVisible, setModalVisible] = useState(false);
    const [searchQuery, setSearchQuery] = useState('');
    const [sortBy, setSortBy] = useState('market_cap'); // market_cap, price, change
    const [filterType, setFilterType] = useState('all'); // all, owned, gainers, losers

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

    const getFilteredAndSortedData = () => {
        let filteredData = cryptoData.filter(crypto =>
            crypto.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
            crypto.symbol.toLowerCase().includes(searchQuery.toLowerCase())
        );

        // Apply filter type
        switch (filterType) {
            case 'owned':
                filteredData = filteredData.filter(crypto => holdings[crypto.id]);
                break;
            case 'gainers':
                filteredData = filteredData.filter(crypto => crypto.price_change_percentage_24h > 0);
                break;
            case 'losers':
                filteredData = filteredData.filter(crypto => crypto.price_change_percentage_24h < 0);
                break;
        }

        // Sort data
        filteredData.sort((a, b) => {
            switch (sortBy) {
                case 'price':
                    return b.current_price - a.current_price;
                case 'change':
                    return Math.abs(b.price_change_percentage_24h) - Math.abs(a.price_change_percentage_24h);
                default:
                    return b.market_cap - a.market_cap;
            }
        });

        return filteredData;
    };

    const openTradeModal = (crypto) => {
        setSelectedCrypto(crypto);
        setModalVisible(true);
    };

    const renderCryptoItem = ({ item, index }) => {
        const isPositive = item.price_change_percentage_24h >= 0;
        const isOwned = holdings[item.id];

        return (
            <TouchableOpacity
                onPress={() => openTradeModal(item)}
                className="bg-gray-800 mx-4 mb-3 rounded-xl p-4 border border-gray-700"
            >
                {/* Rank and basic info */}
                <View className="flex-row items-center justify-between mb-2">
                    <View className="flex-row items-center flex-1">
                        <Text className="text-gray-400 text-sm w-8">#{index + 1}</Text>

                        <View className="w-12 h-12 bg-gray-700 rounded-full items-center justify-center mr-3 relative">
                            <Text className="text-white font-bold text-lg">
                                {item.symbol.charAt(0)}
                            </Text>
                            {isOwned && (
                                <View className="absolute -top-1 -right-1 w-4 h-4 bg-green-500 rounded-full items-center justify-center">
                                    <Ionicons name="checkmark" size={10} color="white" />
                                </View>
                            )}
                        </View>

                        <View className="flex-1">
                            <Text className="text-white font-semibold text-lg">
                                {item.symbol.toUpperCase()}
                            </Text>
                            <Text className="text-gray-400 text-sm" numberOfLines={1}>
                                {item.name}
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
                    </View>
                </View>

                {/* Additional info */}
                <View className="flex-row justify-between items-center">
                    <View>
                        <Text className="text-gray-400 text-xs">Market Cap</Text>
                        <Text className="text-white text-sm font-medium">
                            {formatMarketCap(item.market_cap)}
                        </Text>
                    </View>

                    <View className="items-center">
                        <Text className="text-gray-400 text-xs">Volume 24h</Text>
                        <Text className="text-white text-sm font-medium">
                            {formatMarketCap(item.total_volume)}
                        </Text>
                    </View>

                    <View className="items-end">
                        <Text className="text-gray-400 text-xs">Circulating</Text>
                        <Text className="text-white text-sm font-medium">
                            {formatMarketCap(item.circulating_supply)}
                        </Text>
                    </View>
                </View>

                {/* Owned amount if user has holdings */}
                {isOwned && (
                    <View className="mt-3 pt-3 border-t border-gray-700">
                        <View className="flex-row justify-between">
                            <Text className="text-green-400 text-sm">Your Holdings</Text>
                            <Text className="text-green-400 text-sm font-medium">
                                {holdings[item.id].amount.toFixed(8)} {item.symbol.toUpperCase()}
                            </Text>
                        </View>
                    </View>
                )}
            </TouchableOpacity>
        );
    };

    const renderHeader = () => (
        <View className="px-4 pb-4">
            <Text className="text-white text-2xl font-bold mb-6">Trading</Text>

            {/* Search Bar */}
            <View className="bg-gray-800 rounded-xl mb-4 px-4 py-3 flex-row items-center">
                <Ionicons name="search" size={20} color="#6b7280" />
                <TextInput
                    className="flex-1 text-white ml-3"
                    placeholder="Search cryptocurrencies..."
                    placeholderTextColor="#6b7280"
                    value={searchQuery}
                    onChangeText={setSearchQuery}
                />
                {searchQuery.length > 0 && (
                    <TouchableOpacity onPress={() => setSearchQuery('')}>
                        <Ionicons name="close-circle" size={20} color="#6b7280" />
                    </TouchableOpacity>
                )}
            </View>

            {/* Filter Tabs */}
            <View className="flex-row mb-4 space-x-2">
                {[
                    { key: 'all', label: 'All' },
                    { key: 'owned', label: 'Owned' },
                    { key: 'gainers', label: 'Gainers' },
                    { key: 'losers', label: 'Losers' },
                ].map(filter => (
                    <TouchableOpacity
                        key={filter.key}
                        onPress={() => setFilterType(filter.key)}
                        className={`px-4 py-2 rounded-xl ${filterType === filter.key
                            ? 'bg-primary-500'
                            : 'bg-gray-700'
                            }`}
                    >
                        <Text className={`font-medium ${filterType === filter.key ? 'text-white' : 'text-gray-300'
                            }`}>
                            {filter.label}
                        </Text>
                    </TouchableOpacity>
                ))}
            </View>

            {/* Sort Options */}
            <View className="flex-row justify-between items-center mb-4">
                <Text className="text-gray-300 font-medium">Sort by</Text>
                <View className="flex-row space-x-2">
                    {[
                        { key: 'market_cap', label: 'Market Cap', icon: 'trending-up' },
                        { key: 'price', label: 'Price', icon: 'cash' },
                        { key: 'change', label: 'Change', icon: 'swap-vertical' },
                    ].map(sort => (
                        <TouchableOpacity
                            key={sort.key}
                            onPress={() => setSortBy(sort.key)}
                            className={`flex-row items-center px-3 py-2 rounded-xl ${sortBy === sort.key ? 'bg-primary-500/20 border border-primary-500' : 'bg-gray-700'
                                }`}
                        >
                            <Ionicons
                                name={sort.icon}
                                size={16}
                                color={sortBy === sort.key ? '#3b82f6' : '#9ca3af'}
                            />
                            <Text className={`ml-2 text-sm font-medium ${sortBy === sort.key ? 'text-primary-400' : 'text-gray-300'
                                }`}>
                                {sort.label}
                            </Text>
                        </TouchableOpacity>
                    ))}
                </View>
            </View>
        </View>
    );

    const filteredData = getFilteredAndSortedData();

    return (
        <SafeAreaView className="flex-1 bg-gray-900">
            <FlatList
                data={filteredData}
                renderItem={renderCryptoItem}
                keyExtractor={(item) => item.id}
                ListHeaderComponent={renderHeader}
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

export default TradingScreen;