// Minimal typing for the env vars the Edge function reads (avoids pulling in @types/node).
declare const process: { env: Record<string, string | undefined> }
