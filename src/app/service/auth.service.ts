import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { BehaviorSubject, Observable, tap } from 'rxjs';
import { environment } from '../../environments/environment';
import { AuthResult, AuthTokens, AuthUser, RequestOtpResponse } from '../models/auth.models';

const ACCESS_TOKEN_KEY = 'dc_access_token';
const REFRESH_TOKEN_KEY = 'dc_refresh_token';
const USER_KEY = 'dc_user';

@Injectable({
    providedIn: 'root',
})
export class AuthService {
    private readonly apiBase = environment.apiBaseUrl;

    private currentUserSubject = new BehaviorSubject<AuthUser | null>(this.loadUserFromStorage());
    currentUser$ = this.currentUserSubject.asObservable();

    private tokens: AuthTokens | null = this.loadTokensFromStorage();

    constructor(private http: HttpClient) {}

    // --- API calls ---

    requestOtp(phoneNumber: string): Observable<RequestOtpResponse> {
        return this.http.post<RequestOtpResponse>(`${this.apiBase}/auth/request-otp`, {
            phoneNumber,
        });
    }

    verifyOtp(phoneNumber: string, code: string): Observable<AuthResult> {
        return this.http
            .post<AuthResult>(`${this.apiBase}/auth/verify-otp`, {
                phoneNumber,
                code,
            })
            .pipe(tap((result) => this.handleAuthResult(result)));
    }

    refreshToken(): Observable<AuthResult> {
        if (!this.tokens?.refreshToken) {
            throw new Error('No refresh token available');
        }

        return this.http
            .post<AuthResult>(`${this.apiBase}/auth/refresh`, {
                refreshToken: this.tokens.refreshToken,
            })
            .pipe(tap((result) => this.handleAuthResult(result)));
    }

    logout(): void {
        this.tokens = null;
        this.currentUserSubject.next(null);
        localStorage.removeItem(ACCESS_TOKEN_KEY);
        localStorage.removeItem(REFRESH_TOKEN_KEY);
        localStorage.removeItem(USER_KEY);
    }

    getAccessToken(): string | null {
        return this.tokens?.accessToken ?? null;
    }

    isLoggedIn(): boolean {
        return !!this.tokens?.accessToken;
    }

    // --- Helpers ---

    private handleAuthResult(result: AuthResult): void {
        this.tokens = result.tokens;
        this.currentUserSubject.next(result.user);

        localStorage.setItem(ACCESS_TOKEN_KEY, result.tokens.accessToken);
        localStorage.setItem(REFRESH_TOKEN_KEY, result.tokens.refreshToken);
        localStorage.setItem(USER_KEY, JSON.stringify(result.user));
    }

    private loadTokensFromStorage(): AuthTokens | null {
        const access = localStorage.getItem(ACCESS_TOKEN_KEY);
        const refresh = localStorage.getItem(REFRESH_TOKEN_KEY);
        if (!access || !refresh) return null;

        return {
            accessToken: access,
            refreshToken: refresh,
            accessTokenExpiresAtUtc: '',
            refreshTokenExpiresAtUtc: '',
        };
    }

    private loadUserFromStorage(): AuthUser | null {
        const raw = localStorage.getItem(USER_KEY);
        if (!raw) return null;

        try {
            return JSON.parse(raw) as AuthUser;
        } catch {
            return null;
        }
    }
}
