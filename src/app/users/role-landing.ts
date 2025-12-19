import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';

@Component({
    template: '',
})
export class RoleLandingComponent implements OnInit {
    private readonly ACCESS_KEYS = ['dc.access', 'accessToken', 'token']; // هر چی داشته باشی پوشش می‌ده

    constructor(private router: Router) {}

    ngOnInit(): void {
        const token = this.getAccessToken();
        if (!token) {
            this.router.navigateByUrl('/auth/cover-login', { replaceUrl: true });
            return;
        }

        const roles = this.getRolesFromJwt(token);
        const target = this.pickTargetByRoles(roles);

        this.router.navigateByUrl(target, { replaceUrl: true });
    }

    private getAccessToken(): string | null {
        for (const k of this.ACCESS_KEYS) {
            const v = localStorage.getItem(k);
            if (v) return v;
        }
        return null;
    }

    private getRolesFromJwt(token: string): string[] {
        const payload = this.decodeJwtPayload(token);
        if (!payload) return [];

        // رایج‌ترین حالت‌ها (role می‌تونه string یا string[] باشه)
        const role = payload['role'] ?? payload['roles'] ?? payload['http://schemas.microsoft.com/ws/2008/06/identity/claims/role'];

        if (Array.isArray(role)) return role.filter(Boolean);
        if (typeof role === 'string' && role.trim()) return [role.trim()];
        return [];
    }

    private pickTargetByRoles(roles: string[]): string {
        const has = (r: string) => roles.some((x) => x?.toLowerCase() === r.toLowerCase());

        // Admin/SuperUser → Dashboard
        if (has('SuperUser') || has('Admin')) return '/'; // یا اگر داشبوردت مسیر مشخص دارد: '/dashboard' یا '/pages/index'

        // Manager → پروفایل برگزارکننده
        if (has('Manager')) return '/users/profile/manager';

        // Player → پروفایل بازیکن
        return '/users/profile/player';
    }

    private decodeJwtPayload(token: string): any | null {
        try {
            const parts = token.split('.');
            if (parts.length < 2) return null;

            // base64url -> base64
            const base64 = parts[1].replace(/-/g, '+').replace(/_/g, '/');
            const padded = base64.padEnd(base64.length + (4 - (base64.length % 4 || 4)), '=');

            const json = atob(padded);
            return JSON.parse(json);
        } catch {
            return null;
        }
    }
}
