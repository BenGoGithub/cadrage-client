// Test-side counterpart of the page's sealing: key pair, thumbprint and unsealing
// in Node, following docs/plans/plan-envoi-cadrage-submit.md (section 3).

import { webcrypto } from 'node:crypto';

const { subtle } = webcrypto;
const EC_PARAMS  = { name: 'ECDH', namedCurve: 'P-256' };
const SEAL_INFO  = 'cadrage-client-sealed/v1';

const utf8      = text => new TextEncoder().encode(text);
const fromB64u  = text => Buffer.from(text, 'base64url');
const publicJwk = ({ crv, kty, x, y }) => ({ crv, kty, x, y });

/** RFC 7638 thumbprint of an EC public key. */
export async function thumbprint(jwk) {
  return Buffer.from(await subtle.digest('SHA-256', utf8(JSON.stringify(publicJwk(jwk))))).toString('base64url');
}

/** A throwaway recipient key pair: `{ publicKey, privateKey, keyId }`, keys as JWK. */
export async function generateRecipient() {
  const pair       = await subtle.generateKey(EC_PARAMS, true, ['deriveBits']);
  const privateKey = await subtle.exportKey('jwk', pair.privateKey);
  const publicKey  = publicJwk(privateKey);
  return { publicKey, privateKey, keyId: await thumbprint(publicKey) };
}

/** Opens the `sealed` object of an envelope with the recipient's private JWK; returns the case file. */
export async function unseal(sealed, privateJwk, schemaVersion = 1) {
  const privateKey = await subtle.importKey('jwk', privateJwk, EC_PARAMS, false, ['deriveBits']);
  const ephemeral  = await subtle.importKey('jwk', sealed.epk, EC_PARAMS, false, []);
  const secret     = await subtle.deriveBits({ name: 'ECDH', public: ephemeral }, privateKey, 256);
  const keyInput   = await subtle.importKey('raw', secret, 'HKDF', false, ['deriveKey']);
  const key        = await subtle.deriveKey(
    { name: 'HKDF', hash: 'SHA-256', salt: fromB64u(sealed.salt), info: utf8(SEAL_INFO) },
    keyInput, { name: 'AES-GCM', length: 256 }, false, ['decrypt']);
  const additionalData = utf8(`${sealed.alg}|${sealed.keyId}|${schemaVersion}`);
  const plain = await subtle.decrypt({ name: 'AES-GCM', iv: fromB64u(sealed.iv), additionalData }, key, fromB64u(sealed.ciphertext));
  return JSON.parse(new TextDecoder().decode(plain));
}
