import { Platform } from 'react-native';
import * as SecureStore from 'expo-secure-store';

const TOKEN_KEY = 'accessToken';
const USER_KEY = 'authUser';

const webStorage = {
  getItemAsync: (key: string) => Promise.resolve(globalThis.localStorage?.getItem(key) ?? null),
  setItemAsync: (key: string, value: string) => {
    globalThis.localStorage?.setItem(key, value);
    return Promise.resolve();
  },
  deleteItemAsync: (key: string) => {
    globalThis.localStorage?.removeItem(key);
    return Promise.resolve();
  },
};

const storage = Platform.OS === 'web' ? webStorage : SecureStore;

export const tokenStorage = {
  getToken: () => storage.getItemAsync(TOKEN_KEY),
  getUser: () => storage.getItemAsync(USER_KEY),
  save: async (token: string, user: string) => {
    await storage.setItemAsync(TOKEN_KEY, token);
    await storage.setItemAsync(USER_KEY, user);
  },
  clear: async () => {
    await storage.deleteItemAsync(TOKEN_KEY);
    await storage.deleteItemAsync(USER_KEY);
  },
};
