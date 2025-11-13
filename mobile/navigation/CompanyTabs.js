import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { View, Text, StyleSheet, Platform } from 'react-native';
import CompanyDashboard from '../screen/company/CompanyDashboard';
import OffersScreen from '../screen/company/OffersScreen';
import ManageScreen from '../screen/company/ManageScreen';
import ProfileScreen from '../screen/company/ProfileScreen';
import { FontAwesome5, Feather, Ionicons, MaterialIcons } from '@expo/vector-icons';

const Tab = createBottomTabNavigator();

export default function CompanyTabs() {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        tabBarIcon: ({ color, size }) => {
          switch (route.name) {
            case 'Dashboard':
              return <FontAwesome5 name="building" size={20} color={color} />;
            case 'Offers':
              return <Feather name="file-text" size={20} color={color} />;
            case 'Manage':
              return <Ionicons name="settings-sharp" size={20} color={color} />;
            case 'Profile':
              return <MaterialIcons name="person" size={20} color={color} />;
            default:
              return null;
          }
        },
        tabBarLabel: ({ focused, color }) => (
          <Text style={{ fontSize: 10, color, marginTop: 4 }}>{route.name}</Text>
        ),
        tabBarActiveTintColor: '#007AFF',
        tabBarInactiveTintColor: 'gray',
        headerShown: false,
        tabBarStyle: styles.tabBar,
      })}
    >
      <Tab.Screen name="Dashboard" component={CompanyDashboard} />
      <Tab.Screen name="Offers" component={OffersScreen} />
      <Tab.Screen name="Manage" component={ManageScreen} />
      <Tab.Screen name="Profile" component={ProfileScreen} />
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