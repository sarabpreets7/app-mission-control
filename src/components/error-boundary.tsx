import { Component, type ReactNode } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { logError } from '@/src/lib/utils/error-logger';

interface ErrorBoundaryProps {
  feature: string;
  children: ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
}

export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  state: ErrorBoundaryState = {
    hasError: false,
  };

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true };
  }

  componentDidCatch(error: unknown, errorInfo: { componentStack?: string | null }): void {
    logError(error, {
      feature: this.props.feature,
      operation: 'render',
      metadata: {
        componentStack: errorInfo.componentStack ?? 'unavailable',
      },
    });
  }

  private handleRetry = (): void => {
    this.setState({ hasError: false });
  };

  render(): ReactNode {
    if (this.state.hasError) {
      return (
        <View style={styles.container}>
          <Text style={styles.title}>Something went wrong.</Text>
          <Text style={styles.copy}>Feature: {this.props.feature}</Text>
          <Pressable style={styles.button} onPress={this.handleRetry}>
            <Text style={styles.buttonText}>Try Again</Text>
          </Pressable>
        </View>
      );
    }

    return this.props.children;
  }
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#081421',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
    gap: 10,
  },
  title: {
    color: '#f4d7d7',
    fontSize: 20,
    fontWeight: '700',
  },
  copy: {
    color: '#bda2a2',
    fontSize: 13,
    textAlign: 'center',
  },
  button: {
    marginTop: 4,
    backgroundColor: '#2a75bf',
    borderRadius: 10,
    paddingHorizontal: 16,
    paddingVertical: 10,
  },
  buttonText: {
    color: '#eef6ff',
    fontWeight: '700',
  },
});
