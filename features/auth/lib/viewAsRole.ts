// Using simple HMAC with a secret derived from an original role
import CryptoJS from "crypto-js";

// Generate the signature
export function signViewAsRole(role: string, secret: string) {
  return CryptoJS.HmacSHA256(role, secret).toString();
}

export function verifyViewAsRole(role: string, signature: string, secret: string) {
  return signViewAsRole(role, secret) === signature;
}
