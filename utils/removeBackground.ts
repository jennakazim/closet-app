// utils/removeBackground.ts
import * as FileSystem from 'expo-file-system';
import { NativeModules, Platform } from 'react-native';

const ENV_LAN = process.env.EXPO_PUBLIC_LAN_IP ?? null;
const ENV_PORT = process.env.EXPO_PUBLIC_PROXY_PORT ?? '8788';

function getHostFromBundle(): string | null {
  const url: string | undefined = (NativeModules as any)?.SourceCode?.scriptURL;
  
  if (!url) return null;
  try {
    const afterScheme = url.split('://')[1];  
    const host = afterScheme?.split(':')[0]; 
    return host || null;
  } catch {
    return null;
  }
}

// Candidate endpoints we’ll probe (in order)
const CANDIDATE_ENDPOINTS = [
  // Simulators
  Platform.OS === 'ios'
    ? `http://localhost:${ENV_PORT}/remove-bg`
    : `http://10.0.2.2:${ENV_PORT}/remove-bg`,
  // Explicit LAN from env
  ENV_LAN ? `http://${ENV_LAN}:${ENV_PORT}/remove-bg` : null,
  // Auto-detected LAN from bundle host
  getHostFromBundle() ? `http://${getHostFromBundle()}:${ENV_PORT}/remove-bg` : null,
].filter(Boolean) as string[];

// Replace when you deploy
const PROD_ENDPOINT = 'https://your-prod/remove-bg';

let chosenEndpoint: string | null = null;

async function fetchWithTimeout(input: RequestInfo, init: RequestInit = {}, ms = 20000) {
  const controller = new AbortController();
  const id = setTimeout(() => controller.abort(), ms);
  try {
    return await fetch(input as any, { ...init, signal: controller.signal });
  } finally {
    clearTimeout(id);
  }
}

async function pickEndpoint(): Promise<string | null> {
  if (chosenEndpoint) return chosenEndpoint;

  if (!__DEV__) {
    chosenEndpoint = PROD_ENDPOINT;
    console.log('🧭 Using PROD endpoint:', chosenEndpoint);
    return chosenEndpoint;
  }

  // Try to ping each candidate
  for (const base of CANDIDATE_ENDPOINTS) {
    const pingUrl = base.replace('/remove-bg', '/ping');
    try {
      console.log('📡 Pinging:', pingUrl);
      const r = await fetchWithTimeout(pingUrl, {}, 2500);
      if (r.ok) {
        chosenEndpoint = base;
        console.log('✅ Using DEV endpoint:', chosenEndpoint);
        return chosenEndpoint;
      } else {
        console.log('⚠️ Ping responded non-OK:', r.status);
      }
    } catch (e) {
      console.log('❌ Ping failed for', pingUrl, String(e));
    }
  }

  // Fallback (may still be unreachable, but at least explicit)
  chosenEndpoint = CANDIDATE_ENDPOINTS[CANDIDATE_ENDPOINTS.length - 1] ?? null;
  console.log('👉 Falling back to DEV endpoint:', chosenEndpoint);
  return chosenEndpoint;
}

export async function removeBackgroundAsync(localImageUri: string): Promise<string | null> {
  try {
    console.log('🐬 trying to remove background from:', localImageUri);

    const endpoint = await pickEndpoint();
    if (!endpoint) {
      console.warn('🛑 No reachable proxy endpoint candidates. Check .env and network.');
      return null;
    }
    console.log('🔗 Proxy endpoint:', endpoint);

    // Read the image as base64
    console.log('📦 Reading file as base64…');
    const base64 = await FileSystem.readAsStringAsync(localImageUri, {
      encoding: FileSystem.EncodingType.Base64,
    });

    console.log('🚀 POSTing to proxy…');
    const resp = await fetchWithTimeout(
      endpoint,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ imageBase64: base64 }),
      },
      30000
    );

    const contentType = resp.headers.get('content-type') || '';
    const bodyText = await resp.text();

    if (!resp.ok) {
      console.warn('🛑 Proxy failed:', resp.status, bodyText.slice(0, 300));
      return null;
    }
    if (!contentType.includes('application/json')) {
      console.warn('🛑 Expected JSON but got:', contentType, bodyText.slice(0, 200));
      return null;
    }

    let pngBase64: string | undefined;
    try {
      ({ pngBase64 } = JSON.parse(bodyText));
    } catch (parseErr) {
      console.warn('🛑 JSON parse error:', String(parseErr), 'Body snippet:', bodyText.slice(0, 200));
      return null;
    }
    if (!pngBase64) {
      console.warn('🛑 Proxy JSON missing pngBase64 key.');
      return null;
    }

    const destUri = FileSystem.cacheDirectory! + `nobg_${Date.now()}.png`;
    console.log('💾 Writing processed PNG to cache:', destUri);
    await FileSystem.writeAsStringAsync(destUri, pngBase64, {
      encoding: FileSystem.EncodingType.Base64,
    });

    console.log('🐬 completed background removal:', destUri);
    return destUri;
  } catch (e) {
    console.warn('removeBackgroundAsync error:', e);
    return null;
  }
}
