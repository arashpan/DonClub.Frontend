// src/app/core/guards/role.guard.ts
import { Injectable } from '@angular/core';
import { CanActivate, ActivatedRouteSnapshot, Router, UrlTree } from '@angular/router';
import { currentRoles, isLoggedIn } from '../services/auth.facade';

@Injectable({ providedIn: 'root' })
export class RoleGuard implements CanActivate {
    constructor(private router: Router) {}
    canActivate(route: ActivatedRouteSnapshot): boolean | UrlTree {
        if (!isLoggedIn()) return this.router.parseUrl('/auth/login');
        const need: string[] = route.data['roles'] || [];
        if (!need.length) return true;
        const have = currentRoles();
        const ok = have.some((r) => need.includes(r));
        return ok ? true : this.router.parseUrl('/dashboard');
    }
}
