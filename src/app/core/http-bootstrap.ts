// src/app/core/http-bootstrap.ts
import axios, { AxiosError, AxiosHeaders } from 'axios';
import { environment } from '../../environments/environment';

const ACCESS = 'dc.access';
const REFRESH = 'dc.refresh';

// آدرس پایهٔ API
axios.defaults.baseURL = environment.apiBaseUrl;

// ——— Request interceptor: ست کردن Authorization به‌صورت سازگار با Axios v1
axios.interceptors.request.use((cfg) => {
    const token = localStorage.getItem(ACCESS);
    if (token) {
        if (!cfg.headers) {
            cfg.headers = new AxiosHeaders();
        }
        if (cfg.headers instanceof AxiosHeaders) {
            cfg.headers.set('Authorization', `Bearer ${token}`);
        } else {
            // برای سازگاری با وضعیت‌هایی که headers از نوع معمولی باشد
            (cfg.headers as any)['Authorization'] = `Bearer ${token}`;
        }
    }
    return cfg;
});

// ——— Response interceptor: رفرش توکن + تکرار درخواست اصلی
let refreshing: Promise<string> | null = null;

axios.interceptors.response.use(
    (r) => r,
    async (err: AxiosError<any>) => {
        const status = err.response?.status;
        const original: any = err.config; // علامت‌گذاری برای جلوگیری از حلقه
        if (status === 401 && !original?._retry && localStorage.getItem(REFRESH)) {
            original._retry = true;
            if (!refreshing) {
                refreshing = axios
                    .post<{ accessToken: string }>('/auth/refresh', {
                        refreshToken: localStorage.getItem(REFRESH),
                    })
                    .then((res) => {
                        localStorage.setItem(ACCESS, res.data.accessToken);
                        return res.data.accessToken;
                    })
                    .finally(() => (refreshing = null));
            }
            const access = await refreshing;

            // اعمال هدر Authorization روی درخواست ری‌تری
            if (!original.headers) {
                original.headers = new AxiosHeaders();
            }
            if (original.headers instanceof AxiosHeaders) {
                original.headers.set('Authorization', `Bearer ${access}`);
            } else {
                (original.headers as any)['Authorization'] = `Bearer ${access}`;
            }

            return axios(original);
        }
        return Promise.reject(err);
    },
);
