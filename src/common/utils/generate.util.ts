import * as crypto from 'crypto';

export function getRandomChars(length: number): string {
  return crypto.randomBytes(length).toString('hex').substring(0, length);
}
