import { StatusBar } from 'expo-status-bar';
import { useState } from 'react';
import { Button, Linking, StyleSheet, Text, View } from 'react-native';
import * as WebBrowser from 'expo-web-browser';

const URL = 'https://expo.dev';
const REDIRECT_URL = 'myapp://redirect';

function describeError(error) {
  return `error ${error.code}: ${error.message}`;
}

export default function App() {
  const [authSessionResult, setAuthSessionResult] = useState('not run yet');
  const [linkingResult, setLinkingResult] = useState('not run yet');

  const report = (label, setResult, text) => {
    console.log(`[${label}] ${text}`);
    setResult(text);
  };

  const openAuthSession = async () => {
    report('openAuthSessionAsync', setAuthSessionResult, 'running...');
    try {
      const result = await WebBrowser.openAuthSessionAsync(URL, REDIRECT_URL);
      report('openAuthSessionAsync', setAuthSessionResult, `result: ${JSON.stringify(result)}`);
    } catch (error) {
      report('openAuthSessionAsync', setAuthSessionResult, describeError(error));
    }
  };

  const openWithLinking = async () => {
    report('Linking.openURL', setLinkingResult, 'running...');
    try {
      await Linking.openURL(URL);
      report('Linking.openURL', setLinkingResult, 'resolved: URL opened');
    } catch (error) {
      report('Linking.openURL', setLinkingResult, describeError(error));
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>expo-web-browser package visibility repro</Text>

      <View style={styles.section}>
        <Button title="openAuthSessionAsync" onPress={openAuthSession} />
        <Text testID="authSessionResult" style={styles.result}>
          {authSessionResult}
        </Text>
      </View>

      <View style={styles.section}>
        <Button title="Linking.openURL" onPress={openWithLinking} />
        <Text testID="linkingResult" style={styles.result}>
          {linkingResult}
        </Text>
      </View>

      <StatusBar style="auto" />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
    justifyContent: 'center',
    padding: 24,
  },
  title: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 24,
    textAlign: 'center',
  },
  section: {
    marginBottom: 24,
  },
  result: {
    marginTop: 8,
    fontFamily: 'monospace',
  },
});
