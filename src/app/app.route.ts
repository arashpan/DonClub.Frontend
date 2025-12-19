import { Routes } from '@angular/router';
import { AuthGuard } from './core/guards/auth.guard';
import { RoleGuard } from './core/guards/role.guard';

// dashboard
import { IndexComponent } from './index';
import { AnalyticsComponent } from './analytics';
import { FinanceComponent } from './finance';
import { CryptoComponent } from './crypto';

// widgets
import { WidgetsComponent } from './widgets';

// tables
import { TablesComponent } from './tables';

// font-icons
import { FontIconsComponent } from './font-icons';

// charts
import { ChartsComponent } from './charts';

// dragndrop
import { DragndropComponent } from './dragndrop';

// layouts
import { AppLayout } from './layouts/app-layout';
import { AuthLayout } from './layouts/auth-layout';

// pages
import { KnowledgeBaseComponent } from './pages/knowledge-base';
import { FaqComponent } from './pages/faq';

export const routes: Routes = [
    {
        path: '',
        component: AppLayout,
        children: [
            // dashboard

            //{ path: '', component: IndexComponent, data: { title: 'Sales Admin' } },
            // ✅ Home (/) role-based redirect (Admin -> dashboard, others -> profile)
            {
                path: '',
                pathMatch: 'full',
                canActivate: [AuthGuard],
                loadComponent: () => import('./auth/post-login-redirect/post-login-redirect.component').then((m) => m.PostLoginRedirectComponent),
            },

            // ✅ Admin Dashboard (only Admin/SuperUser)
            {
                path: 'admin/dashboard',
                component: IndexComponent,
                canActivate: [AuthGuard, RoleGuard],
                data: { title: 'Admin Dashboard', roles: ['Admin', 'SuperUser'] },
            },

            {
                path: 'analytics',
                component: AnalyticsComponent,
                canActivate: [AuthGuard, RoleGuard],
                data: { title: 'Analytics Admin', roles: ['Admin', 'SuperUser'] },
            },
            {
                path: 'finance',
                component: FinanceComponent,
                canActivate: [AuthGuard, RoleGuard],
                data: { title: 'Finance Admin', roles: ['Admin', 'SuperUser'] },
            },
            { path: 'crypto', component: CryptoComponent, canActivate: [AuthGuard, RoleGuard], data: { title: 'Crypto Admin', roles: ['Admin', 'SuperUser'] } },

            // widgets
            { path: 'widgets', component: WidgetsComponent, canActivate: [AuthGuard, RoleGuard], data: { title: 'Widgets', roles: ['Admin', 'SuperUser'] } },

            // font-icons
            { path: 'font-icons', component: FontIconsComponent, data: { title: 'Font Icons' } },

            // charts
            { path: 'charts', component: ChartsComponent, data: { title: 'Charts' } },

            // dragndrop
            { path: 'dragndrop', component: DragndropComponent, data: { title: 'Dragndrop' } },

            // pages
            { path: 'pages/knowledge-base', component: KnowledgeBaseComponent, data: { title: 'Knowledge Base' } },
            { path: 'pages/faq', component: FaqComponent, data: { title: 'FAQ' } },

            //apps
            { path: '', loadChildren: () => import('./apps/apps.module').then((d) => d.AppsModule) },

            // components
            { path: '', loadChildren: () => import('./components/components.module').then((d) => d.ComponentsModule) },

            // elements
            { path: '', loadChildren: () => import('./elements/elements.module').then((d) => d.ElementsModule) },

            // forms
            { path: '', loadChildren: () => import('./forms/form.module').then((d) => d.FormModule) },

            // users
            { path: '', loadChildren: () => import('./users/user.module').then((d) => d.UsersModule) },

            // tables
            { path: 'tables', component: TablesComponent, data: { title: 'Tables' } },
            { path: '', loadChildren: () => import('./datatables/datatables.module').then((d) => d.DatatablesModule) },
        ],
    },

    {
        path: '',
        component: AuthLayout,
        children: [
            // pages
            { path: '', loadChildren: () => import('./pages/pages.module').then((d) => d.PagesModule) },

            // auth
            { path: '', loadChildren: () => import('./auth/auth.module').then((d) => d.AuthModule) },
            {
                path: 'post-login',
                canActivate: [AuthGuard],
                loadComponent: () => import('./auth/post-login-redirect/post-login-redirect.component').then((m) => m.PostLoginRedirectComponent),
            },
        ],
    },
];
