import { v4 as uuidv4, v5 as uuidv5, v7 as uuidv7 } from 'uuid';
import * as crypto from 'crypto';

const HASH_ALGO = 'sha512';

function hash(...args: string[]): string {
  return crypto.createHash(HASH_ALGO).update(args.join('')).digest('hex');
}

function secret(): string {
  return hash(
    process.env.APP_SECRET || process.env.DATABASE_URL || 'default-secret',
  );
}

export function uuid(...args: any[]): string {
  if (args.length) {
    return uuidv5(hash(...args, secret()), uuidv5.DNS);
  }

  return process.env.USE_UUIDV7 === 'true' ? uuidv7() : uuidv4();
}
