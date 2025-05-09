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
import CompanySuccess from '../screen/company/CompanySuccess';
import CompanyOfferModal from '../screen/company/CompanyOfferModal';
import CompanyDashboard from '../screen/company/CompanyDashboard'; 
import CompanyDetail from '../screen/company/CompanyDetail';
import InvestorDetail from '../screen/investor/InvestorDetail';
import InvestorSuccess from '../screen/investor/InvestorSuccess';
import InvestorDashboard from '../screen/investor/InvestorDashboard'; 
import InvestorOfferModal from '../screen/investor/InvestorOfferModal';
import Offers from '../screen/company/OffersScreen.js';
import CompanyTabs from './CompanyTabs';
import InvestorTabs from './InvestorTabs';




const Stack = createNativeStackNavigator();

export default function AppNavigation() {
  return (
    <NavigationContainer>
      <Stack.Navigator initisalRouteName="Home">
  <Stack.Screen name="Home" component={HomeScreen} options={{ headerShown: false }} />
  <Stack.Screen name="Login" component={LoginScreen} options={{ headerShown: false }}/>
  <Stack.Screen name="Signup" component={SignupScreen} options={{ headerShown: false }}/>
  <Stack.Screen name="RoleChoice" component={RoleChoiceScreen} options={{ headerShown: false }}/>
  <Stack.Screen name="CompanyForm" component={CompanyForm} options={{ headerShown: false }}/>
  <Stack.Screen name="CompanySuccess" component={CompanySuccess} options={{ headerShown: false }}/>
  <Stack.Screen name="CompanyDashboard" component={CompanyTabs} options={{ headerShown: false }} />
  <Stack.Screen name="CompanyDetail" component={CompanyDetail} options={{ headerShown: false }}/>
  <Stack.Screen name="CompanyOfferModal" component={CompanyOfferModal}
          options={{ 
            headerShown: false,
            presentation: 'modal' 
          }}
        />
  <Stack.Screen name="CompanyTabs" component={CompanyTabs} options={{ headerShown: false }} />
  <Stack.Screen name="Offers" component={Offers} />
  <Stack.Screen name="InvestorForm" component={InvestorForm} options={{ headerShown: false }}/>
  <Stack.Screen name="InvestorDetail" component={InvestorDetail} options={{ headerShown: false }}/>
  <Stack.Screen name="InvestorSuccess" component={InvestorSuccess} options={{ headerShown: false }}/>
  <Stack.Screen name="InvestorDashboard" component={InvestorTabs} options={{ headerShown: false }} />
  <Stack.Screen name="InvestorOfferModal" component={InvestorOfferModal}
          options={{ 
            headerShown: false,
            presentation: 'modal' 
          }}
        />


</Stack.Navigator>

    </NavigationContainer>
  );
}
