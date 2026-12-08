import {
  verifyAdminPassword,
  createAdminSessionToken,
  extractBearerToken,
  verifyAdminSessionToken,
  isAdminConfigured,
  isBlobConfigured,
  jsonResponse
} from './_lib/auth.js';

export async function GET(request: Request): Promise<Response> {
  try {
    const token = extractBearerToken(request);
    const authenticated = verifyAdminSessionToken(token);

    return jsonResponse({
      authenticated,
      adminConfigured: isAdminConfigured(),
      blobConfigured: isBlobConfigured()
    });
  } catch {
    return jsonResponse(
      {
        code: 'SERVER_ERROR',
        error: 'Lỗi máy chủ khi kiểm tra trạng thái đăng nhập.'
      },
      500
    );
  }
}

export async function POST(request: Request): Promise<Response> {
  try {
    if (!isAdminConfigured()) {
      return jsonResponse(
        {
          code: 'ADMIN_NOT_CONFIGURED',
          error: 'Máy chủ chưa cấu hình biến môi trường ADMIN_PASSWORD.'
        },
        503
      );
    }

    let body: { password?: unknown } = {};
    try {
      body = (await request.json()) as { password?: unknown };
    } catch {
      return jsonResponse(
        {
          code: 'INVALID_REQUEST',
          error: 'Dữ liệu yêu cầu đăng nhập không hợp lệ.'
        },
        400
      );
    }

    const password = typeof body.password === 'string' ? body.password.trim() : '';
    if (!password) {
      return jsonResponse(
        {
          code: 'EMPTY_PASSWORD',
          error: 'Vui lòng nhập mật khẩu quản trị.'
        },
        400
      );
    }

    if (!verifyAdminPassword(password)) {
      return jsonResponse(
        {
          code: 'INVALID_PASSWORD',
          error: 'Mật khẩu quản trị không chính xác.'
        },
        401
      );
    }

    const { token, expiresAt } = createAdminSessionToken();
    return jsonResponse({
      authenticated: true,
      token,
      expiresAt
    });
  } catch {
    return jsonResponse(
      {
        code: 'SERVER_ERROR',
        error: 'Lỗi hệ thống xác thực trên máy chủ.'
      },
      500
    );
  }
}
