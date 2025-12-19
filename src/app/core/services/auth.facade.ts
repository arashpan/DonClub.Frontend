import axios, { AxiosError, AxiosHeaders, AxiosInstance } from 'axios';
import { BehaviorSubject } from 'rxjs';
import { environment } from 'src/environments/environment';
import { DonClubApiClient, AuthResultDto, RequestOtpResultDto } from './api-client';
import { donClubClient } from './donclub-client';

const ACCESS = 'dc.access';
const REFRESH = 'dc.refresh';

export interface AuthState {
    isLoggedIn: boolean;
    userId?: string;
    roles?: string[];
}

export const authState$ = new BehaviorSubject<AuthState>({
    isLoggedIn: !!localStorage.getItem(ACCESS),
});

// ---------- Axios instance (isolated + safe) ----------
let _axios: AxiosInstance | null = null;
function http(): AxiosInstance {
    if (_axios) return _axios;

    _axios = axios.create({
        baseURL: environment.apiBaseUrl, // مهم: بدون /api
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
    });

    // attach access token
    _axios.interceptors.request.use((cfg) => {
        const t = localStorage.getItem(ACCESS);
        if (t) {
            if (!cfg.headers) cfg.headers = new AxiosHeaders();
            if (cfg.headers instanceof AxiosHeaders) cfg.headers.set('Authorization', `Bearer ${t}`);
            else (cfg.headers as any)['Authorization'] = `Bearer ${t}`;
        }
        return cfg;
    });

    return _axios;
}

// ---------- NSwag Client ----------
let _client: DonClubApiClient | null = null;
function api(): DonClubApiClient {
    if (_client) return _client;
    _client = new DonClubApiClient(environment.apiBaseUrl, http());
    return _client;
}

// ---------- Helpers ----------
function parseJwtSafe(token: string | null): any | undefined {
    if (!token) return undefined;
    try {
        return JSON.parse(atob(token.split('.')[1]));
    } catch {
        return undefined;
    }
}

function updateStateFromToken(token: string | null) {
    const p = parseJwtSafe(token);
    const roles = Array.isArray(p?.role) ? p.role : p?.role ? [p.role] : [];
    authState$.next({ isLoggedIn: !!token, userId: p?.sub, roles });
}

function updateStateFromAccessToken(token: string | null) {
    const p = parseJwtSafe(token);
    const roles = Array.isArray(p?.role) ? p.role : p?.role ? [p.role] : [];
    authState$.next({ isLoggedIn: !!token, userId: p?.sub, roles });
}

function setTokens(accessToken: string, refreshToken?: string) {
    localStorage.setItem(ACCESS, accessToken);
    if (refreshToken) localStorage.setItem(REFRESH, refreshToken);
    updateStateFromAccessToken(accessToken);
}

function clearTokens() {
    localStorage.removeItem(ACCESS);
    localStorage.removeItem(REFRESH);
    updateStateFromAccessToken(null);
}

function extractApiError(err: any): string {
    // NSwag often throws exceptions with .response and .status
    const msg = err?.response?.error?.message || err?.response?.message || err?.responseText || err?.message;
    return msg || 'خطای نامشخص';
}

// ---------- Public API ----------
// export async function requestOtp(phone: string): Promise<RequestOtpResultDto> {
//     try {
//         // مهم: dto دقیقاً طبق api-client.ts => phoneNumber
//         return await api().requestOtp({ phoneNumber: phone });
//     } catch (e: any) {
//         console.error('requestOtp failed:', e);
//         throw new Error(extractApiError(e));
//     }
// }
export async function requestOtp(phoneNumber: string) {
    // DTO بک‌اندت: PhoneNumber
    return await donClubClient.requestOtp({ phoneNumber });
}
// export async function verifyOtp(phone: string, code: string): Promise<AuthResultDto> {
//     try {
//         const res = await api().verifyOtp({ phoneNumber: phone, code });

//         // نام فیلدها ممکنه در بک‌اند شما AccessToken/RefreshToken یا accessToken/refreshToken باشه
//         const access = (res as any).accessToken || (res as any).AccessToken;
//         const refresh = (res as any).refreshToken || (res as any).RefreshToken;

//         if (!access) throw new Error('Access token was not returned from server.');
//         setTokens(access, refresh);

//         return res;
//     } catch (e: any) {
//         console.error('verifyOtp failed:', e);
//         throw new Error(extractApiError(e));
//     }
// }
export async function verifyOtp(phoneNumber: string, code: string) {
    const res: any = await donClubClient.verifyOtp({ phoneNumber, code });

    const access = res?.tokens?.accessToken;
    const refresh = res?.tokens?.refreshToken;

    if (!access) throw new Error('Access token was not returned from server.');

    localStorage.setItem(ACCESS, access);
    if (refresh) localStorage.setItem(REFRESH, refresh);

    // اگر state داری آپدیتش کن
    // updateStateFromToken(access);

    return res;
}

export async function refreshAccessToken(): Promise<string> {
    const refreshToken = localStorage.getItem(REFRESH);
    if (!refreshToken) throw new Error('No refresh token');

    const res: any = await donClubClient.refresh({ refreshToken });

    const access = res?.tokens?.accessToken;
    const refresh = res?.tokens?.refreshToken;

    if (!access) throw new Error('Access token was not returned from server.');

    localStorage.setItem(ACCESS, access);
    if (refresh) localStorage.setItem(REFRESH, refresh);

    // updateStateFromToken(access);

    return access;
}

// export function logout() {
//     clearTokens();
// }

export function logout() {
    localStorage.removeItem(ACCESS);
    localStorage.removeItem(REFRESH);
    updateStateFromToken(null);
}

export function isLoggedIn(): boolean {
    return !!localStorage.getItem(ACCESS);
}

export function currentUserId(): string | undefined {
    return parseJwtSafe(localStorage.getItem(ACCESS))?.sub;
}

export function currentRoles(): string[] {
    const p = parseJwtSafe(localStorage.getItem(ACCESS));
    return Array.isArray(p?.role) ? p.role : p?.role ? [p.role] : [];
}
