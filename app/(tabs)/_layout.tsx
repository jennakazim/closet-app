import { Ionicons } from '@expo/vector-icons';
import { Tabs } from 'expo-router';
import React, { useState } from 'react';
import { Modal, Platform, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

import { HapticTab } from '@/components/HapticTab';
import { IconSymbol } from '@/components/ui/IconSymbol';
import TabBarBackground from '@/components/ui/TabBarBackground';
import { Colors } from '@/constants/Colors';
import { useColorScheme } from '@/hooks/useColorScheme';

type AddNewTabBarButtonProps = {
  onPress: (route: 'newitem' | 'newoutfit') => void;
  color: string;
};


// This component displays a button to add new items or outfits.
// When pressed, it opens a modal with options to add a new item or outfit.
function AddNewTabBarButton({ onPress, color }: AddNewTabBarButtonProps) {
  const [modalVisible, setModalVisible] = useState(false);

  return (
    <>
      <TouchableOpacity
        onPress={() => setModalVisible(true)}
        style={{ alignItems: 'center', justifyContent: 'center', height: 50 }}
      >
        <Ionicons name="add-circle" size={28} color={color} />
        <Text style={{ fontSize: 12, color, marginTop: 2 }}>Add New</Text>
      </TouchableOpacity>

      <Modal
        visible={modalVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalBox}>
            <Text style={{ fontWeight: 'bold', fontSize: 18, marginBottom: 16 }}>Add New</Text>
            {/* Go to new item page */}
            <TouchableOpacity
              style={styles.optionButton}
              onPress={() => {
                setModalVisible(false);
                onPress('newitem');
              }}
            >
              <Text style={styles.optionText}>Add New Item</Text>
            </TouchableOpacity>
            {/* Go to new outfit page */}
            <TouchableOpacity
              style={styles.optionButton}
              onPress={() => {
                setModalVisible(false);
                onPress('newoutfit');
              }}
            >
              <Text style={styles.optionText}>Add New Outfit</Text>
            </TouchableOpacity>

            <TouchableOpacity onPress={() => setModalVisible(false)}>
              <Text style={{ color: 'red', marginTop: 12 }}>Cancel</Text>
            </TouchableOpacity>

          </View>
        </View>
      </Modal>
    </>
  );
}


// STYLING
const styles = StyleSheet.create({
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.3)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalBox: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 24,
    minWidth: 220,
    alignItems: 'center',
  },
  optionButton: {
    paddingVertical: 12,
    width: '100%',
    alignItems: 'center',
  },
  optionText: {
    fontSize: 16,
  },
});



// ACTUAL BUTTONS
export default function TabLayout() {
  const colorScheme = useColorScheme();

  return (
    <Tabs
      screenOptions={{
        tabBarActiveTintColor: Colors[colorScheme ?? 'light'].tint,
        headerShown: false,
        tabBarButton: HapticTab,
        tabBarBackground: TabBarBackground,
        tabBarStyle: Platform.select({
          ios: {
            // Use a transparent background on iOS to show the blur effect
            position: 'absolute',
          },
          default: {},
        }),
      }}>
        
      <Tabs.Screen
        name="index"
        options={{
          title: 'Closet',
          tabBarIcon: ({ color }) => <IconSymbol size={28} name="tshirt.fill" color={color} />,
        }}
      />
      
      <Tabs.Screen
        name="explore"
        options={{
          title: 'Outfits',
          tabBarIcon: ({ color }) => <IconSymbol size={28} name="hanger" color={color} />,
        }}
      />

      <Tabs.Screen
        name="addnewdummy"
        options={{
          title: 'Add New',
          tabBarButton: () => {
            const { router } = require('expo-router');
            return (
              <AddNewTabBarButton
                color={Colors[colorScheme ?? 'light'].tint}
                onPress={(route) => {
                  router.navigate(route);
                }}
              />
            );
          },
        }}
      />

    </Tabs>
  );
}
