import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Routes, RouterModule } from '@angular/router';

// shared module
import { SharedModule } from 'src/shared.module';

import { UserAccountSettingsComponent } from './user-account-settings';
import { ProfileComponent } from './profile';
import { RoleLandingComponent } from './role-landing';

const routes: Routes = [
    // نقش‌محور (بعد از لاگین اینجا میایم)
    { path: 'users/landing', component: RoleLandingComponent, data: { title: 'Redirect' } },

    // فعلاً همه‌ی نقش‌ها از همین Profile موجود استفاده می‌کنن (بعداً جداش می‌کنیم)
    { path: 'users/profile/player', component: ProfileComponent, data: { title: 'Player Profile', role: 'Player' } },
    { path: 'users/profile/manager', component: ProfileComponent, data: { title: 'Manager Profile', role: 'Manager' } },
    { path: 'users/profile/admin', component: ProfileComponent, data: { title: 'Admin Profile', role: 'Admin' } },
    { path: 'users/profile/superuser', component: ProfileComponent, data: { title: 'SuperUser Profile', role: 'SuperUser' } },

    // مسیرهای قبلی خود template
    {
        path: 'users/user-account-settings',
        component: UserAccountSettingsComponent,
        data: { title: 'Account Setting' },
    },
    { path: 'users/profile', component: ProfileComponent, data: { title: 'User Profile' } },
];

@NgModule({
    imports: [RouterModule.forChild(routes), CommonModule, SharedModule.forRoot()],
    declarations: [UserAccountSettingsComponent, ProfileComponent, RoleLandingComponent],
})
export class UsersModule {}
