import axios, { AxiosHeaders, AxiosInstance } from 'axios';
import { environment } from 'src/environments/environment';
import { DonClubApiClient } from './api-client';

const ACCESS = 'dc.access';
const REFRESH = 'dc.refresh';

function normalizeBaseUrl(url: string): string {
    // اگر کسی apiBaseUrl را با /api ست کرده باشد، درستش می‌کنیم
    const u = (url || '').replace(/\/+$/, '');
    return u.endsWith('/api') ? u.slice(0, -4) : u;
}

export const donClubAxios: AxiosInstance = axios.create({
    baseURL: normalizeBaseUrl(environment.apiBaseUrl),
    // مهم: اجازه نمی‌دیم axios خودش JSON رو object کنه
    responseType: 'text',
    transformResponse: [(data) => data],
    headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
});

// Attach access token
donClubAxios.interceptors.request.use((cfg) => {
    const token = localStorage.getItem(ACCESS);
    if (token) {
        if (!cfg.headers) cfg.headers = new AxiosHeaders();
        if (cfg.headers instanceof AxiosHeaders) cfg.headers.set('Authorization', `Bearer ${token}`);
        else (cfg.headers as any)['Authorization'] = `Bearer ${token}`;
    }
    return cfg;
});

// Optional: اگر refresh رو در همین interceptor می‌خوای بعداً اضافه می‌کنیم.
// فعلاً برای شروع لازم نیست.

export const donClubClient = new DonClubApiClient(normalizeBaseUrl(environment.apiBaseUrl), donClubAxios);
