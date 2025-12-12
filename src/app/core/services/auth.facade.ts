// src/app/core/services/auth.facade.ts
import { BehaviorSubject } from 'rxjs';
import { DonClubApiClient } from './api-client';

const ACCESS = 'dc.access';
const REFRESH = 'dc.refresh';

const api = new DonClubApiClient();

/* ================== Types ================== */
export interface AuthTokens {
    accessToken: string;
    refreshToken: string;
}

export interface JwtPayload {
    sub?: string;
    role?: string | string[];
    exp?: number;
    iat?: number;
    [key: string]: any;
}

export interface AuthState {
    isLoggedIn: boolean;
    userId?: string;
    roles?: string[];
}

/* ================== State ================== */
const initialState: AuthState = {
    isLoggedIn: !!localStorage.getItem(ACCESS),
};

export const authState$ = new BehaviorSubject<AuthState>(initialState);

/* ================== Helpers ================== */
function parseJwtSafe(token: string | null): JwtPayload | undefined {
    if (!token) return undefined;
    try {
        return JSON.parse(atob(token.split('.')[1]));
    } catch {
        return undefined;
    }
}

function updateStateFromToken(token: string | null) {
    const payload = parseJwtSafe(token);
    const roles = Array.isArray(payload?.role) ? payload!.role : payload?.role ? [payload.role] : [];

    authState$.next({
        isLoggedIn: !!token,
        userId: payload?.sub,
        roles,
    });
}

function setTokens(tokens: AuthTokens) {
    localStorage.setItem(ACCESS, tokens.accessToken);
    localStorage.setItem(REFRESH, tokens.refreshToken);
    updateStateFromToken(tokens.accessToken);
}

function clearTokens() {
    localStorage.removeItem(ACCESS);
    localStorage.removeItem(REFRESH);
    updateStateFromToken(null);
}

/* ================== API method resolver ================== */
function getMethod<T = any>(...names: string[]): (...a: any[]) => Promise<T> {
    for (const name of names) {
        const fn = (api as any)[name];
        if (typeof fn === 'function') {
            return fn.bind(api);
        }
    }
    throw new Error(`Auth API method not found. Tried: ${names.join(', ')}`);
}

/* ================== Public Facade ================== */
export async function requestOtp(phone: string): Promise<void> {
    const fn = getMethod('authRequestOtp', 'requestOtp');
    await fn({ phone });
}

export async function verifyOtp(phone: string, code: string): Promise<void> {
    const fn = getMethod<AuthTokens>('authVerifyOtp', 'verifyOtp');
    const tokens = await fn({ phone, code });
    setTokens(tokens);
}

export async function refreshAccessToken(): Promise<string> {
    const refreshToken = localStorage.getItem(REFRESH);
    if (!refreshToken) throw new Error('No refresh token');

    const fn = getMethod<{ accessToken: string }>('authRefresh', 'refresh');
    const res = await fn({ refreshToken });

    localStorage.setItem(ACCESS, res.accessToken);
    updateStateFromToken(res.accessToken);

    return res.accessToken;
}

export function logout(): void {
    clearTokens();
}

export function isLoggedIn(): boolean {
    return !!localStorage.getItem(ACCESS);
}

export function currentRoles(): string[] {
    const payload = parseJwtSafe(localStorage.getItem(ACCESS));
    if (!payload?.role) return [];
    return Array.isArray(payload.role) ? payload.role : [payload.role];
}

export function currentUserId(): string | undefined {
    return parseJwtSafe(localStorage.getItem(ACCESS))?.sub;
}

export function currentAccessToken(): string | undefined {
    return localStorage.getItem(ACCESS) ?? undefined;
}
