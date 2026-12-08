import crypto from 'node:crypto';

const SESSION_TTL_MS = 12 * 60 * 60 * 1000; // 12 giờ

export function getAdminPasswordFromEnv(): string {
  return (process.env.ADMIN_PASSWORD || '').trim();
}

export function isAdminConfigured(): boolean {
  return getAdminPasswordFromEnv().length > 0;
}

export function isBlobConfigured(): boolean {
  return Boolean(process.env.BLOB_READ_WRITE_TOKEN || process.env.VERCEL_OIDC_TOKEN);
}

function getSigningKey(): Buffer {
  const secretSource = (process.env.AUTH_SECRET || '').trim() || getAdminPasswordFromEnv();
  return crypto
    .createHash('sha256')
    .update(`portfolio-album-admin-v1:${secretSource}`)
    .digest();
}

export function verifyAdminPassword(candidate: string): boolean {
  const configured = getAdminPasswordFromEnv();
  if (!configured || typeof candidate !== 'string' || !candidate) {
    return false;
  }

  const candidateHash = crypto.createHash('sha256').update(candidate).digest();
  const configuredHash = crypto.createHash('sha256').update(configured).digest();
  return crypto.timingSafeEqual(candidateHash, configuredHash);
}

interface AdminTokenPayload {
  role: 'admin';
  iat: number;
  exp: number;
}

export function createAdminSessionToken(): { token: string; expiresAt: number } {
  const now = Date.now();
  const expiresAt = now + SESSION_TTL_MS;
  const payload: AdminTokenPayload = {
    role: 'admin',
    iat: now,
    exp: expiresAt
  };

  const payloadEncoded = Buffer.from(JSON.stringify(payload), 'utf8').toString('base64url');
  const signature = crypto
    .createHmac('sha256', getSigningKey())
    .update(payloadEncoded)
    .digest('base64url');

  return {
    token: `${payloadEncoded}.${signature}`,
    expiresAt
  };
}

export function verifyAdminSessionToken(token: string | null | undefined): boolean {
  if (!isAdminConfigured() || !token || typeof token !== 'string') {
    return false;
  }

  const parts = token.split('.');
  if (parts.length !== 2) {
    return false;
  }

  const [payloadEncoded, signatureProvided] = parts;
  if (!payloadEncoded || !signatureProvided) {
    return false;
  }

  const expectedSignature = crypto
    .createHmac('sha256', getSigningKey())
    .update(payloadEncoded)
    .digest('base64url');

  const sigBuf = Buffer.from(signatureProvided, 'utf8');
  const expectedBuf = Buffer.from(expectedSignature, 'utf8');
  if (sigBuf.length !== expectedBuf.length || !crypto.timingSafeEqual(sigBuf, expectedBuf)) {
    return false;
  }

  try {
    const payload = JSON.parse(Buffer.from(payloadEncoded, 'base64url').toString('utf8')) as AdminTokenPayload;
    return (
      payload &&
      payload.role === 'admin' &&
      typeof payload.exp === 'number' &&
      payload.exp > Date.now()
    );
  } catch {
    return false;
  }
}

export function extractBearerToken(request: Request): string | null {
  const authHeader = request.headers.get('authorization') || request.headers.get('Authorization');
  if (!authHeader) return null;
  const match = /^Bearer\s+(.+)$/i.exec(authHeader.trim());
  return match ? match[1].trim() : null;
}

export function jsonResponse(data: unknown, status = 200): Response {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store'
    }
  });
}

export function requireAdminAuth(request: Request): Response | null {
  if (!isAdminConfigured()) {
    return jsonResponse(
      { error: 'Chưa cấu hình biến môi trường ADMIN_PASSWORD trên máy chủ.' },
      503
    );
  }

  const token = extractBearerToken(request);
  if (!verifyAdminSessionToken(token)) {
    return jsonResponse(
      { error: 'Mật khẩu quản trị không hợp lệ hoặc phiên đăng nhập đã hết hạn.' },
      401
    );
  }

  return null;
}
