import {
  verifyAdminPassword,
  createAdminSessionToken,
  extractBearerToken,
  verifyAdminSessionToken,
  isAdminConfigured,
  isBlobConfigured,
  jsonResponse
} from './_lib/auth';

export async function GET(request: Request): Promise<Response> {
  const token = extractBearerToken(request);
  const authenticated = verifyAdminSessionToken(token);

  return jsonResponse({
    authenticated,
    adminConfigured: isAdminConfigured(),
    blobConfigured: isBlobConfigured()
  });
}

export async function POST(request: Request): Promise<Response> {
  if (!isAdminConfigured()) {
    return jsonResponse(
      { error: 'Chưa cấu hình biến môi trường ADMIN_PASSWORD trên máy chủ.' },
      503
    );
  }

  let body: { password?: unknown } = {};
  try {
    body = (await request.json()) as { password?: unknown };
  } catch {
    return jsonResponse({ error: 'Dữ liệu đăng nhập không hợp lệ.' }, 400);
  }

  const password = typeof body.password === 'string' ? body.password : '';
  if (!password) {
    return jsonResponse({ error: 'Vui lòng nhập mật khẩu quản trị.' }, 400);
  }

  if (!verifyAdminPassword(password)) {
    return jsonResponse({ error: 'Mật khẩu quản trị không chính xác.' }, 401);
  }

  const { token, expiresAt } = createAdminSessionToken();
  return jsonResponse({
    authenticated: true,
    token,
    expiresAt
  });
}
