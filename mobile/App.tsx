import { NavigationContainer } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Ionicons } from '@expo/vector-icons';
import { StatusBar } from 'expo-status-bar';
import { View, Text, Platform } from 'react-native';

import HomeScreen from './src/screens/HomeScreen';
import ConsultScreen from './src/screens/ConsultScreen';
import ProfileScreen from './src/screens/ProfileScreen';

const Tab = createBottomTabNavigator();

const BLUE = '#1A3A8F';
const GRAY = '#9CA3AF';

// Bottom safe area padding — extra on web where safe-area is not applied automatically
const TAB_HEIGHT = Platform.OS === 'web' ? 70 : 62;
const TAB_PADDING_BOTTOM = Platform.OS === 'web' ? 10 : 8;

export default function App() {
  return (
    <NavigationContainer>
      <StatusBar style="dark" />
      <Tab.Navigator
        screenOptions={({ route }) => ({
          headerShown: false,
          tabBarActiveTintColor: BLUE,
          tabBarInactiveTintColor: GRAY,
          tabBarStyle: {
            backgroundColor: '#FFFFFF',
            borderTopWidth: 1,
            borderTopColor: '#E8EDF5',
            paddingTop: 6,
            paddingBottom: TAB_PADDING_BOTTOM,
            height: TAB_HEIGHT,
            shadowColor: '#000',
            shadowOffset: { width: 0, height: -2 },
            shadowOpacity: 0.06,
            shadowRadius: 8,
            elevation: 10,
          },
          tabBarLabelStyle: {
            fontSize: 11,
            fontWeight: '600',
            marginTop: 2,
          },
          tabBarIconStyle: { marginTop: 2 },
          tabBarIcon: ({ focused, color, size }) => {
            let iconName: keyof typeof Ionicons.glyphMap;
            if (route.name === 'Home') {
              iconName = focused ? 'home' : 'home-outline';
            } else {
              iconName = focused ? 'person' : 'person-outline';
            }
            return <Ionicons name={iconName} size={size} color={color} />;
          },
        })}
      >
        <Tab.Screen name="Home" component={HomeScreen} />
        <Tab.Screen
          name="Consult"
          component={ConsultScreen}
          options={{
            tabBarLabel: 'Consult',
            tabBarIcon: ({ focused }) => (
              /* Figma-style: rounded blue pill button with medical cross */
              <View style={{
                width: 52,
                height: 34,
                borderRadius: 17,
                backgroundColor: focused ? BLUE : '#CBD5E1',
                alignItems: 'center',
                justifyContent: 'center',
                marginTop: -2,
                shadowColor: BLUE,
                shadowOffset: { width: 0, height: 3 },
                shadowOpacity: focused ? 0.35 : 0,
                shadowRadius: 6,
                elevation: focused ? 6 : 0,
              }}>
                <Ionicons name="mic" size={18} color="#FFFFFF" />
              </View>
            ),
          }}
        />
        <Tab.Screen name="Profile" component={ProfileScreen} />
      </Tab.Navigator>
    </NavigationContainer>
  );
}
