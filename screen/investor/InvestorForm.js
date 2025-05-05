import React from 'react';
import { View, Text, StyleSheet } from 'react-native';

const InvestorForm = () => {
  return (
    <View style={styles.container}>
      <Text style={styles.text}>Page vide</Text>
    </View>
  );
};

export default InvestorForm;

const styles = StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: '#fff',
      alignItems: 'center',
      justifyContent: 'center',
    },
    text: {
      fontSize: 20,
      color: '#555',
    },
  });