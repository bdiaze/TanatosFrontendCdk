import { Component, inject, ChangeDetectionStrategy, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { EmptyHero } from '../empty-hero/empty-hero';
import { PwaUpdate } from '@/app/services/pwa-update';

@Component({
    selector: 'app-redirect-to-home',
    imports: [EmptyHero],
    templateUrl: './redirect-to-home.html',
    changeDetection: ChangeDetectionStrategy.Eager,
    styleUrl: './redirect-to-home.scss',
})
export class RedirectToHome implements OnInit {
    private readonly pwaUpdate = inject(PwaUpdate);
    private readonly router = inject(Router);

    async ngOnInit(): Promise<void> {
        const updateAvailable = await this.pwaUpdate.checkForUpdate();
        if (updateAvailable) {
            await this.pwaUpdate.activateUpdate();
            return;
        }

        await this.router.navigateByUrl('/', {
            replaceUrl: true,
        });
    }
}
