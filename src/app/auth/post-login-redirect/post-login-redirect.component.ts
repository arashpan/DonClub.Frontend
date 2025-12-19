import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { currentRoles, isLoggedIn } from 'src/app/core/services/auth.facade';

@Component({
    selector: 'app-post-login-redirect',
    template: '', // هیچ UI لازم نیست
})
export class PostLoginRedirectComponent implements OnInit {
    constructor(private router: Router) {}

    ngOnInit(): void {
        if (!isLoggedIn()) {
            // مسیر لاگین در Vristo معمولاً همین است
            this.router.navigateByUrl('/auth/cover-login', { replaceUrl: true });
            return;
        }

        const roles = (currentRoles() || []).map((r) => (r || '').toLowerCase());

        // Admin/SuperUser -> Admin Dashboard
        if (roles.includes('superuser') || roles.includes('admin')) {
            this.router.navigateByUrl('/admin/dashboard', { replaceUrl: true });
            return;
        }

        // Manager -> profile
        if (roles.includes('manager')) {
            this.router.navigateByUrl('/users/profile/manager', { replaceUrl: true });
            return;
        }

        // Player (default)
        this.router.navigateByUrl('/users/profile/player', { replaceUrl: true });
    }
}
