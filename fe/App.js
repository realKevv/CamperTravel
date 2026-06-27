import 'react-native-gesture-handler';
import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createDrawerNavigator } from '@react-navigation/drawer';


// Import delle tue schermate
import HomeScreen from './screens/HomeScreen';
import CamperScreen from './screens/CamperScreen';
import SosteScreen from './screens/SosteScreen';
import SpeseScreen from './screens/SpeseScreen';
import MappaScreen from './screens/MappaScreen';

const Drawer = createDrawerNavigator();

export default function App() {
  return (
    <NavigationContainer>
      <Drawer.Navigator
        initialRouteName="Home"
        screenOptions={{
          headerStyle: { backgroundColor: '#dd4600ff' },
          headerTintColor: '#fff',
          drawerActiveTintColor: '#dd4600ff',
          drawerStyle: { backgroundColor: '#fff', width: 250 },
        }}
      >
        <Drawer.Screen name="Home" component={HomeScreen} options={{ title: 'Home' }} />
        <Drawer.Screen name="I Miei Camper" component={CamperScreen} />
        <Drawer.Screen
          name="Diario Soste"
          component={SosteScreen}
          options={{ title: 'Le mie Soste 📍' }}
        />
        <Drawer.Screen
          name="Mappa Soste"
          component={MappaScreen}
          options={{ title: 'Mappa Soste 🗺️' }}
        />
        <Drawer.Screen name="Spese Manutenzione" component={SpeseScreen} />
      </Drawer.Navigator>
    </NavigationContainer>
  );
}