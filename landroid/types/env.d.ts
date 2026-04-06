// Type declarations for react-native-dotenv environment variables
// These must match the keys defined in .env / .env.example

declare module '@env' {
    export const SUPABASE_URL: string;
    export const SUPABASE_ANON_KEY: string;
    export const FIREBASE_API_KEY: string;
    export const FIREBASE_AUTH_DOMAIN: string;
    export const FIREBASE_PROJECT_ID: string;
    export const FIREBASE_STORAGE_BUCKET: string;
    export const FIREBASE_MESSAGING_SENDER_ID: string;
    export const FIREBASE_APP_ID: string;
    export const GOOGLE_WEB_CLIENT_ID: string;
}
