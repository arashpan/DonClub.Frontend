import { Injectable } from '@angular/core';
import { HttpEvent, HttpHandler, HttpInterceptor, HttpRequest, HttpErrorResponse } from '@angular/common/http';
import { Observable, catchError, switchMap, throwError } from 'rxjs';
import { AuthService } from './auth.service';

@Injectable()
export class AuthInterceptor implements HttpInterceptor {
    private isRefreshing = false;

    constructor(private auth: AuthService) {}

    intercept(req: HttpRequest<any>, next: HttpHandler): Observable<HttpEvent<any>> {
        const token = this.auth.getAccessToken();
        let clone = req;

        if (token) {
            clone = req.clone({
                setHeaders: {
                    Authorization: `Bearer ${token}`,
                },
            });
        }

        return next.handle(clone).pipe(
            catchError((error: HttpErrorResponse) => {
                if (error.status === 401 && !this.isRefreshing && this.auth.isLoggedIn()) {
                    this.isRefreshing = true;

                    return this.auth.refreshToken().pipe(
                        switchMap(() => {
                            const newToken = this.auth.getAccessToken();
                            this.isRefreshing = false;

                            const retryReq = newToken ? clone.clone({ setHeaders: { Authorization: `Bearer ${newToken}` } }) : clone;

                            return next.handle(retryReq);
                        }),
                        catchError((err) => {
                            this.isRefreshing = false;
                            this.auth.logout();
                            return throwError(() => err);
                        }),
                    );
                }

                return throwError(() => error);
            }),
        );
    }
}
