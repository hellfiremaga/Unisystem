// Shared by the local encryption script and the browser. No password is stored.
export const ITERATIONS = 600000;
const utf8 = new TextEncoder();
const decoder = new TextDecoder('utf-8', { fatal: true });

function toBase64(bytes) {
  let binary = '';
  for (let i = 0; i < bytes.length; i += 8192) {
    binary += String.fromCharCode(...bytes.subarray(i, i + 8192));
  }
  return btoa(binary);
}

function fromBase64(value) {
  if (typeof value !== 'string') throw new Error('Invalid vault');
  return Uint8Array.from(atob(value), c => c.charCodeAt(0));
}

function aad(id) {
  return utf8.encode('Unisystem-campagne-v1:' + id);
}

export function validVaultId(id) {
  return typeof id === 'string' && /^[a-z0-9][a-z0-9-]{0,47}$/.test(id) && id !== 'index';
}

async function deriveKey(password, salt, provider) {
  const material = await provider.subtle.importKey('raw', utf8.encode(password), 'PBKDF2', false, ['deriveKey']);
  return provider.subtle.deriveKey(
    { name: 'PBKDF2', hash: 'SHA-256', salt, iterations: ITERATIONS },
    material, { name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt']
  );
}

export async function encryptVault(id, data, password, provider = globalThis.crypto) {
  if (!validVaultId(id)) throw new Error('Invalid vault ID');
  const salt = provider.getRandomValues(new Uint8Array(16));
  const iv = provider.getRandomValues(new Uint8Array(12));
  const key = await deriveKey(password, salt, provider);
  const bytes = await provider.subtle.encrypt(
    { name: 'AES-GCM', iv, additionalData: aad(id), tagLength: 128 },
    key, utf8.encode(JSON.stringify(data))
  );
  return {
    version: 1, kdf: 'PBKDF2-SHA-256', iterations: ITERATIONS, cipher: 'AES-256-GCM',
    salt: toBase64(salt), iv: toBase64(iv), ciphertext: toBase64(new Uint8Array(bytes)),
  };
}

export async function decryptVault(id, envelope, password, provider = globalThis.crypto) {
  if (!validVaultId(id) || !envelope || envelope.version !== 1 ||
      envelope.kdf !== 'PBKDF2-SHA-256' || envelope.iterations !== ITERATIONS ||
      envelope.cipher !== 'AES-256-GCM') throw new Error('Invalid vault');
  const salt = fromBase64(envelope.salt);
  const iv = fromBase64(envelope.iv);
  const ciphertext = fromBase64(envelope.ciphertext);
  if (salt.length !== 16 || iv.length !== 12 || ciphertext.length < 16) throw new Error('Invalid vault');
  const key = await deriveKey(password, salt, provider);
  const bytes = await provider.subtle.decrypt(
    { name: 'AES-GCM', iv, additionalData: aad(id), tagLength: 128 }, key, ciphertext
  );
  return JSON.parse(decoder.decode(bytes));
}
