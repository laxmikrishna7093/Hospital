// src/proxy.js
import { NextResponse } from 'next/server';

function decodeToken(token) {
  try {
    const parts = token.split('.');
    if (parts.length !== 3) return null;
    
    const payload = JSON.parse(atob(parts[1]));
    
    if (payload.exp && payload.exp * 1000 < Date.now()) {
      return null;
    }
    
    return payload;
  } catch (error) {
    return null;
  }
}

const roleRoutes = {
  'SUPER_ADMIN': '/super-admin',
  'HOSPITAL_ADMIN': '/hospital',
  'DOCTOR': '/doctor',
  'USER': '/user',
};

const roleDashboards = {
  'SUPER_ADMIN': '/super-admin/dashboard',
  'HOSPITAL_ADMIN': '/hospital/dashboard',
  'DOCTOR': '/doctor/dashboard',
  'USER': '/user/home',
};

// ✅ Renamed from `middleware` to `proxy`
export function proxy(request) {
  const { pathname } = request.nextUrl;
  const token = request.cookies.get('auth-token')?.value;

  if (
    pathname.startsWith('/_next') ||
    pathname.startsWith('/public') ||
    pathname.startsWith('/favicon') ||
    pathname.includes('.') ||
    pathname.startsWith('/api/auth/login') ||
    pathname.startsWith('/api/auth/register')
  ) {
    return NextResponse.next();
  }

  const publicRoutes = ['/', '/login', '/register', '/forgot-password'];
  const isPublicRoute = publicRoutes.includes(pathname);

  if (isPublicRoute) {
    if (token && (pathname === '/login' || pathname === '/register')) {
      const decoded = decodeToken(token);
      if (decoded && decoded.role) {
        const dashboardUrl = roleDashboards[decoded.role] || '/user/home';
        return NextResponse.redirect(new URL(dashboardUrl, request.url));
      }
    }
    return NextResponse.next();
  }

  if (!token) {
    if (pathname.startsWith('/api/')) {
      return NextResponse.json(
        { message: 'Unauthorized - Please login' },
        { status: 401 }
      );
    }
    const loginUrl = new URL('/login', request.url);
    loginUrl.searchParams.set('redirect', pathname);
    return NextResponse.redirect(loginUrl);
  }

  const decoded = decodeToken(token);
  
  if (!decoded) {
    const response = pathname.startsWith('/api/')
      ? NextResponse.json({ message: 'Session expired' }, { status: 401 })
      : NextResponse.redirect(new URL('/login', request.url));
    
    response.cookies.delete('auth-token');
    return response;
  }

  const userRole = decoded.role;
  const allowedRoutePrefix = roleRoutes[userRole];

  if (allowedRoutePrefix) {
    const isAccessingAllowedRoute = pathname.startsWith(allowedRoutePrefix);
    const isAccessingApi = pathname.startsWith('/api/');

    if (!isAccessingAllowedRoute && !isAccessingApi) {
      const dashboardUrl = roleDashboards[userRole] || '/user/home';
      return NextResponse.redirect(new URL(dashboardUrl, request.url));
    }
  }

  if (pathname.startsWith('/api/')) {
    const requestHeaders = new Headers(request.headers);
    requestHeaders.set('x-user-id', decoded.id);
    requestHeaders.set('x-user-role', decoded.role);
    requestHeaders.set('x-user-email', decoded.email);
    
    if (decoded.hospitalId) {
      requestHeaders.set('x-hospital-id', decoded.hospitalId);
    }

    return NextResponse.next({
      request: {
        headers: requestHeaders,
      },
    });
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    '/((?!_next/static|_next/image|favicon.ico|public).*)',
  ],
};
