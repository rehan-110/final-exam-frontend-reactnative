// src/components/ErrorBoundary.js
import React from 'react';
import { View, StyleSheet } from 'react-native';
import { Text, Button, Card } from 'react-native-paper';

class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null, errorInfo: null };
  }

  componentDidCatch(error, errorInfo) {
    console.log('🚨 Error Boundary Caught:', error, errorInfo);
    this.setState({
      hasError: true,
      error: error,
      errorInfo: errorInfo
    });
  }

  render() {
    if (this.state.hasError) {
      return (
        <View style={styles.container}>
          <Card style={styles.card}>
            <Card.Content>
              <Text style={styles.title}>Oops! Something went wrong</Text>
              <Text style={styles.message}>
                {this.state.error?.toString() || 'An unexpected error occurred'}
              </Text>
              <Button 
                mode="contained" 
                onPress={() => this.setState({ hasError: false, error: null, errorInfo: null })}
                style={styles.button}
              >
                Try Again
              </Button>
              <Button 
                mode="outlined" 
                onPress={() => console.log('Error details:', this.state.errorInfo)}
                style={styles.button}
              >
                View Details (Check Console)
              </Button>
            </Card.Content>
          </Card>
        </View>
      );
    }

    return this.props.children;
  }
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    padding: 16,
    backgroundColor: '#F8FAFC',
  },
  card: {
    padding: 20,
  },
  title: {
    fontSize: 20,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 12,
    color: '#EF4444',
  },
  message: {
    textAlign: 'center',
    marginBottom: 20,
    color: '#64748B',
    lineHeight: 20,
  },
  button: {
    marginTop: 8,
  },
});

export default ErrorBoundary;