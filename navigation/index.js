// navigation/index.js
import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';

import LoginScreen from '../screen/auth/LoginScreen';
import SignupScreen from '../screen/auth/SignupScreen';
import RoleChoiceScreen from '../screen/auth/RoleChoiceScreen';
import HomeScreen from '../screen/auth/HomeScreen';
import CompanyForm from '../screen/company/CompanyForm';
import InvestorForm from '../screen/investor/InvestorForm';





const Stack = createNativeStackNavigator();

export default function AppNavigation() {
  return (
    <NavigationContainer>
      <Stack.Navigator initisalRouteName="Home">
  <Stack.Screen name="Home" component={HomeScreen} options={{ headerShown: false }} />
  <Stack.Screen name="Login" component={LoginScreen} options={{ headerShown: false }}/>
  <Stack.Screen name="Signup" component={SignupScreen} />
  <Stack.Screen name="RoleChoice" component={RoleChoiceScreen} options={{ headerShown: false }}/>
  <Stack.Screen name="InvestorForm" component={InvestorForm} options={{ headerShown: false }}/>
  <Stack.Screen name="CompanyForm" component={CompanyForm} options={{ headerShown: false }}/>

</Stack.Navigator>

    </NavigationContainer>
  );
}
