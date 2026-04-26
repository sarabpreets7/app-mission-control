import AsyncStorage from '@react-native-async-storage/async-storage';
import { Platform } from 'react-native';
import * as SecureStore from 'expo-secure-store';

const NOTE_PREFIX = 'mission-control:note:';

function keyForLaunch(launchId: string): string {
  return `${NOTE_PREFIX}${launchId}`;
}

function shouldUseSecureStore(): boolean {
  return Platform.OS !== 'web';
}

export async function loadNote(launchId: string): Promise<string> {
  const key = keyForLaunch(launchId);

  if (shouldUseSecureStore()) {
    try {
      const value = await SecureStore.getItemAsync(key);
      return value ?? '';
    } catch {
      // Continue with AsyncStorage fallback.
    }
  }

  const value = await AsyncStorage.getItem(key);
  return value ?? '';
}

export async function saveNote(launchId: string, note: string): Promise<void> {
  const key = keyForLaunch(launchId);
  const isEmpty = note.trim().length === 0;

  if (shouldUseSecureStore()) {
    try {
      if (isEmpty) {
        await SecureStore.deleteItemAsync(key);
      } else {
        await SecureStore.setItemAsync(key, note);
      }
      return;
    } catch {
      // Continue with AsyncStorage fallback.
    }
  }

  if (isEmpty) {
    await AsyncStorage.removeItem(key);
    return;
  }

  await AsyncStorage.setItem(key, note);
}

export function notesStorageLabel(): string {
  return shouldUseSecureStore() ? 'Encrypted at Rest' : 'Browser Local Storage';
}

export function notesCanBeEncrypted(): boolean {
  return shouldUseSecureStore();
}
