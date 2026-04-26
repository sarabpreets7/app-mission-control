import * as SecureStore from 'expo-secure-store';

const NOTE_PREFIX = 'mission-control:note:';

function keyForLaunch(launchId: string): string {
  return `${NOTE_PREFIX}${launchId}`;
}

export async function loadNote(launchId: string): Promise<string> {
  const value = await SecureStore.getItemAsync(keyForLaunch(launchId));
  return value ?? '';
}

export async function saveNote(launchId: string, note: string): Promise<void> {
  if (note.trim().length === 0) {
    await SecureStore.deleteItemAsync(keyForLaunch(launchId));
    return;
  }

  await SecureStore.setItemAsync(keyForLaunch(launchId), note);
}
