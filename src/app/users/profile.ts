import { Component } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { toggleAnimation } from 'src/app/shared/animations';

@Component({
    templateUrl: './profile.html',
    animations: [toggleAnimation],
})
export class ProfileComponent {
    role = 'User';

    constructor(route: ActivatedRoute) {
        route.data.subscribe((d) => {
            this.role = d?.['role'] ?? 'User';
        });
    }
}
