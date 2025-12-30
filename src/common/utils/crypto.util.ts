import * as crypto from 'crypto';

const HASH_ALGO = 'sha512';
const HASH_ENCODING = 'hex';

export function hash(...args: string[]): string {
  return crypto
    .createHash(HASH_ALGO)
    .update(args.join(''))
    .digest(HASH_ENCODING);
}

export function secret(): string {
  return hash(
    process.env.APP_SECRET || process.env.DATABASE_URL || 'default-secret',
  );
}
