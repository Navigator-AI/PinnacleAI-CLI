interface ImportMetaEnv {
  readonly VITE_PINNACLE_SERVER_HOST: string
  readonly VITE_PINNACLE_SERVER_PORT: string
}

interface ImportMeta {
  readonly env: ImportMetaEnv
}
