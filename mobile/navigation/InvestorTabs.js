import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { View, Text, StyleSheet, Platform } from 'react-native';
import { FontAwesome5, Feather, Ionicons, MaterialIcons } from '@expo/vector-icons';

import InvestorDashboard from '../screen/investor/InvestorDashboard';
import MyOffersScreen from '../screen/investor/InvestorOffersScreen';
import DiscoverScreen from '../screen/investor/DiscoverScreen';
import InvestorProfileScreen from '../screen/investor/InvestorProfileScreen';

const Tab = createBottomTabNavigator();

export default function InvestorTabs() {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        tabBarIcon: ({ color, size }) => {
          switch (route.name) {
            case 'Dashboard':
              return <FontAwesome5 name="chart-line" size={20} color={color} />;
            case 'MyOffers':
              return <Feather name="briefcase" size={20} color={color} />;
            case 'Discover':
              return <Ionicons name="search" size={20} color={color} />;
            case 'Profile':
              return <MaterialIcons name="person" size={20} color={color} />;
            default:
              return null;
          }
        },
        tabBarLabel: ({ focused, color }) => (
          <Text style={{ fontSize: 10, color, marginTop: 4 }}>{route.name}</Text>
        ),
        tabBarActiveTintColor: '#34C759',
        tabBarInactiveTintColor: 'gray',
        headerShown: false,
        tabBarStyle: styles.tabBar,
      })}
    >
      <Tab.Screen name="Dashboard" component={InvestorDashboard} />
      <Tab.Screen name="MyOffers" component={MyOffersScreen} />
      <Tab.Screen name="Discover" component={DiscoverScreen} />
      <Tab.Screen name="Profile" component={InvestorProfileScreen} />
    </Tab.Navigator>
  );
}

const styles = StyleSheet.create({
  tabBar: {
    position: 'absolute',
    bottom: 0,
    left: 20,
    right: 20,
    elevation: 5,
    backgroundColor: '#fff',
    borderRadius: 15,
    height: Platform.OS === 'ios' ? 80 : 60,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 6,
  },
});
