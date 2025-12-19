import { Component } from '@angular/core';
import { toggleAnimation } from 'src/app/shared/animations';
import { Router } from '@angular/router';
import { Store } from '@ngrx/store';
import { TranslateService } from '@ngx-translate/core';
import { AppService } from 'src/app/service/app.service';
import { requestOtp, verifyOtp } from 'src/app/core/services/auth.facade';

@Component({
    templateUrl: './cover-login.html',
    animations: [toggleAnimation],
})
export class CoverLoginComponent {
    store: any;
    currYear: number = new Date().getFullYear();
    constructor(
        public translate: TranslateService,
        public storeData: Store<any>,
        public router: Router,
        private appSetting: AppService,
    ) {
        this.initStore();
    }
    async initStore() {
        this.storeData
            .select((d) => d.index)
            .subscribe((d) => {
                this.store = d;
            });
    }

    changeLanguage(item: any) {
        this.translate.use(item.code);
        this.appSetting.toggleLanguage(item);
        if (this.store.locale?.toLowerCase() === 'ae') {
            this.storeData.dispatch({ type: 'toggleRTL', payload: 'rtl' });
        } else {
            this.storeData.dispatch({ type: 'toggleRTL', payload: 'ltr' });
        }
        window.location.reload();
    }

    // ===== OTP Login State =====
    step: 'phone' | 'otp' = 'phone';
    phone = '';
    otp = '';
    loading = false;
    error: string | null = null;
    info: string | null = null;

    async onRequestOtp() {
        this.error = null;
        this.info = null;

        const phone = (this.phone || '').trim();
        if (!phone) {
            this.error = 'شماره موبایل را وارد کنید.';
            return;
        }

        this.loading = true;
        try {
            await requestOtp(phone);
            this.step = 'otp';
            this.info = 'کد تایید ارسال شد.';
        } catch (e: any) {
            this.error = this.extractMessage(e);
        } finally {
            this.loading = false;
        }
    }

    async onVerifyOtp() {
        this.error = null;
        this.info = null;

        const phone = (this.phone || '').trim();
        const otp = (this.otp || '').trim();

        if (!phone) {
            this.error = 'شماره موبایل را وارد کنید.';
            this.step = 'phone';
            return;
        }

        if (!otp) {
            this.error = 'کد تایید را وارد کنید.';
            return;
        }

        this.loading = true;
        try {
            await verifyOtp(phone, otp);
            // بعد از لاگین موفق، بفرست به صفحه اصلی تمپلیت
            await this.router.navigateByUrl('/users/landing');
        } catch (e: any) {
            this.error = this.extractMessage(e);
        } finally {
            this.loading = false;
        }
    }

    backToPhone() {
        this.step = 'phone';
        this.otp = '';
        this.error = null;
        this.info = null;
    }

    private extractMessage(err: any): string {
        return err?.response?.data?.error?.message || err?.response?.data?.message || err?.message || 'خطای نامشخص';
    }
}
