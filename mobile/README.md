# Brandsforless Mobile

Customer-facing mobile storefront. Built with Expo SDK 56 + Expo Router + TypeScript, talking to the NestJS backend's `/api` routes. Runs on iOS, Android, and web.

## Stack

- Expo Router (file-based routing, `src/app`), `NativeTabs` for the native tab bar, `expo-router/ui` Tabs for the web tab bar
- TanStack Query + Axios for API data
- `expo-secure-store` for the JWT on iOS/Android, `localStorage` fallback on web
- Theming via the template's built-in `ThemedView`/`ThemedText` + `Colors`/`Spacing` tokens (no Tailwind/NativeWind — kept consistent with what the scaffold already ships, and avoids an unconfirmed interaction with the `reactCompiler` experiment enabled in `app.json`)

## Getting started

```bash
cd mobile
npm install
cp .env.example .env   # point EXPO_PUBLIC_API_URL at your backend
npx expo start
```

Press `w` for web, or scan the QR code with Expo Go for a device. The backend's `CORS_ORIGIN` must include whichever origin you're testing from (web dev server defaults to `http://localhost:8081`, already included).

If testing on a physical device or emulator instead of web, `localhost` won't resolve to your dev machine — use your LAN IP or `10.0.2.2` (Android emulator) in `EXPO_PUBLIC_API_URL`.

## Structure

- `src/app/(tabs)/` — Home, Shop, Cart, Account tab screens
- `src/app/product/[id].tsx` — product detail, with the same specifications table as the web storefront
- `src/app/login.tsx`, `register.tsx`, `checkout.tsx`, `orders/` — pushed stack screens
- `src/api/`, `src/types/`, `src/context/auth-context.tsx` — same shape as `web/`'s equivalents, adapted for React Native
