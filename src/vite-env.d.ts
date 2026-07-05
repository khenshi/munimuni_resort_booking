// 👈 1. This special comment tells TS to load Vite's default types (which fixes your error)
/// <reference types="vite/client" />

// 👈 2. The Senior Touch: Strictly type your specific environment variables
interface ImportMetaEnv {
  readonly VITE_API_URL: string;
  // add more env variables here as your app grows
}

// 👈 3. Merge it into the global ImportMeta interface
interface ImportMeta {
  readonly env: ImportMetaEnv;
}