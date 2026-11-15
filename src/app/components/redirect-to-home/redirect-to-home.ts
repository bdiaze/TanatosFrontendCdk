import { Component, inject, ChangeDetectionStrategy, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { SwUpdate } from '@angular/service-worker';
import { EmptyHero } from '../empty-hero/empty-hero';

@Component({
    selector: 'app-redirect-to-home',
    imports: [EmptyHero],
    templateUrl: './redirect-to-home.html',
    changeDetection: ChangeDetectionStrategy.Eager,
    styleUrl: './redirect-to-home.scss',
})
export class RedirectToHome implements OnInit {
    private readonly swUpdate = inject(SwUpdate);
    private readonly router = inject(Router);

    async ngOnInit(): Promise<void> {
        await this.checkForNewVersion();
    }

    private async checkForNewVersion(): Promise<void> {
        if (this.swUpdate.isEnabled) {
            try {
                console.log('Checkeando version PWA previo a redirección...');
                const updateAvailable = await this.swUpdate.checkForUpdate();

                if (updateAvailable) {
                    console.log('Se encuentra nueva versión de PWA, recargando aplicación...');
                    window.location.reload();
                    return;
                }
            } catch (error) {
                console.error('Error verificando actualización PWA', error);
            }
        }

        console.log('Página no encontrada, redirigiendo a página de inicio...');
        await this.router.navigateByUrl('/', {
            replaceUrl: true,
        });
    }
}
