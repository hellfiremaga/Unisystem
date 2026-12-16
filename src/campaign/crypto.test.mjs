import test from 'node:test';
import assert from 'node:assert/strict';
import { webcrypto } from 'node:crypto';
import { encryptVault, decryptVault } from './crypto.mjs';

const id = 'mj';
const data = { version: 1, documents: [{ title: 'Secret de campagne', text: 'Éléments privés' }] };
const pass = 'phrase aléatoire réservée au test unitaire';

test('round trip, randomized encryption and rejection of altered data', async () => {
  const a = await encryptVault(id, data, pass, webcrypto);
  const b = await encryptVault(id, data, pass, webcrypto);
  assert.notEqual(a.salt, b.salt);
  assert.notEqual(a.iv, b.iv);
  assert.notEqual(a.ciphertext, b.ciphertext);
  assert.ok(!JSON.stringify(a).includes('Secret de campagne'));
  assert.deepEqual(await decryptVault(id, a, pass, webcrypto), data);
  await assert.rejects(decryptVault(id, a, 'incorrect', webcrypto));
  await assert.rejects(decryptVault('joueur', a, pass, webcrypto));
  const altered = { ...a, ciphertext: (a.ciphertext[0] === 'A' ? 'B' : 'A') + a.ciphertext.slice(1) };
  await assert.rejects(decryptVault(id, altered, pass, webcrypto));
  await assert.rejects(decryptVault(id, { ...a, iterations: 1 }, pass, webcrypto));
});
