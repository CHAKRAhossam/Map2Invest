import React from 'react';
import { Modal, View, Text, TouchableOpacity, StyleSheet } from 'react-native';

const CompanyDetail = ({ visible, onClose, company, onOffer }) => {
  if (!company) return null;
  
  return (
    <Modal
      animationType="slide"
      transparent={true}
      visible={visible}
      onRequestClose={onClose}
    >
      <View style={styles.overlay}>
        <View style={styles.modalContainer}>
          <TouchableOpacity style={styles.closeButton} onPress={onClose}>
            <Text style={styles.closeText}>×</Text>
          </TouchableOpacity>
          
          <Text style={styles.title}>{company.name}</Text>
          
          <Text style={styles.label}>Secteur</Text>
          <Text style={styles.detail}>{company.sector}</Text>
          
          <Text style={styles.label}>Description</Text>
          <Text style={styles.detail}>{company.description}</Text>
          
          <TouchableOpacity style={styles.button} onPress={onOffer}>
            <Text style={styles.buttonText}>Send offer</Text>
          </TouchableOpacity>
          
          <TouchableOpacity style={[styles.button, styles.cancelButton]} onPress={onClose}>
            <Text style={styles.buttonText}>Fermer</Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );
};


const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: '#00000099',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContainer: {
    backgroundColor: '#fff',
    width: '85%',
    borderRadius: 20,
    padding: 20,
    elevation: 10,
    alignItems: 'center',
  },
  closeButton: {
    alignSelf: 'flex-end',
  },
  closeText: {
    fontSize: 24,
    color: '#000',
  },
  title: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 20,
    textAlign: 'center',
  },
  label: {
    alignSelf: 'flex-start',
    fontWeight: '600',
    marginBottom: 2,
    marginTop: 8,
  },
  detail: {
    alignSelf: 'flex-start',
    fontSize: 16,
    marginBottom: 6,
    color: '#333',
  },
  button: {
    backgroundColor: '#34C759', // Green theme color for investor side
    paddingVertical: 10,
    borderRadius: 8,
    width: '100%',
    alignItems: 'center',
    marginTop: 12,
  },
  cancelButton: {
    backgroundColor: '#999',
    padding: 12,
    borderRadius: 8,
    marginRight: 1,
    alignItems: 'center',
  },
  buttonText: {
    color: '#fff',
    fontWeight: '600',
  },
});

export default CompanyDetail;
