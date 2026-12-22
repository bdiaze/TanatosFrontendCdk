import { ClienteDao } from '@/app/daos/cliente-dao';
import { SalCliente } from '@/app/entities/others/sal-cliente';
import { SalClienteObtenerPorPaginacion } from '@/app/entities/others/sal-cliente-obtener-por-paginacion';
import { getErrorMessage } from '@/app/helpers/error-message';
import { TourService } from '@/app/helpers/tour-service';
import { FormatearTelefonoPipe } from '@/app/pipes/formatear-telefono-pipe';
import { RutPipe } from '@/app/pipes/rut-pipe';
import { NegocioStore } from '@/app/services/negocio-store';
import { DatePipe, TitleCasePipe } from '@angular/common';
import { Component, DestroyRef, effect, inject, linkedSignal, signal, untracked } from '@angular/core';
import { takeUntilDestroyed, toSignal } from '@angular/core/rxjs-interop';
import { form, FormField } from '@angular/forms/signals';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { NgIcon, provideIcons } from '@ng-icons/core';
import {
    lucideCircleEllipsis,
    lucideEllipsis,
    lucideMail,
    lucidePlus,
    lucideSearch,
    lucideSmartphone,
    lucideStone,
    lucideStore,
    lucideTriangleAlert,
    lucideUserRound,
    lucideUsersRound,
    lucideX,
} from '@ng-icons/lucide';
import { HlmAlertImports } from '@spartan-ng/helm/alert';
import { HlmBadgeImports } from '@spartan-ng/helm/badge';
import { HlmBreadcrumbImports } from '@spartan-ng/helm/breadcrumb';
import { HlmButtonImports } from '@spartan-ng/helm/button';
import { HlmDropdownMenuImports } from '@spartan-ng/helm/dropdown-menu';
import { HlmIcon } from '@spartan-ng/helm/icon';
import { HlmInputGroupImports } from '@spartan-ng/helm/input-group';
import { HlmSkeletonImports } from '@spartan-ng/helm/skeleton';
import { HlmSpinnerImports } from '@spartan-ng/helm/spinner';
import { HlmTableImports } from '@spartan-ng/helm/table';
import { HlmTooltipImports } from '@spartan-ng/helm/tooltip';
import { HlmH3, HlmH4 } from '@spartan-ng/helm/typography';
import { DriveStep } from 'driver.js';
import { catchError, EMPTY, finalize, map, Subject, switchMap, tap, timer } from 'rxjs';

@Component({
    imports: [
        HlmH3,
        HlmH4,
        HlmIcon,
        NgIcon,
        HlmBreadcrumbImports,
        HlmButtonImports,
        HlmTableImports,
        HlmInputGroupImports,
        FormField,
        HlmSkeletonImports,
        HlmDropdownMenuImports,
        RutPipe,
        HlmTooltipImports,
        RouterLink,
        HlmAlertImports,
        HlmSpinnerImports,
        FormatearTelefonoPipe,
        HlmBadgeImports,
    ],
    selector: 'app-consulta-clientes',
    styleUrl: './consulta-clientes.scss',
    templateUrl: './consulta-clientes.html',
    providers: [
        provideIcons({
            lucideUsersRound,
            lucideSearch,
            lucideX,
            lucideEllipsis,
            lucideUserRound,
            lucideStore,
            lucidePlus,
            lucideTriangleAlert,
            lucideSmartphone,
            lucideMail,
            lucideCircleEllipsis,
        }),
        DatePipe,
        TitleCasePipe,
    ],
})
export class ConsultaClientes {
    private readonly destroyRef = inject(DestroyRef);
    private readonly clienteDao = inject(ClienteDao);

    private readonly tourService = inject(TourService);
    readonly router = inject(Router);

    private readonly route = inject(ActivatedRoute);
    private readonly ayuda = toSignal(this.route.queryParamMap.pipe(map((p) => p.get('ayuda'))));
    private readonly busqueda = toSignal(this.route.queryParamMap.pipe(map((p) => p.get('busqueda'))));

    private readonly datePipe = inject(DatePipe);
    private readonly titleCasePipe = inject(TitleCasePipe);

    negocioStore = inject(NegocioStore);

    error = signal('');

    siguienteId = signal<number | null>(null);

    filtrarBusqueda = linkedSignal(() => ({ busqueda: this.busqueda() ?? '' }));
    formFiltrarBusqueda = form(this.filtrarBusqueda);

    clientes = signal<SalCliente[]>([]);

    private ultimoIdNegocio: number | null = null;
    private ultimaBusqueda: string | null = null;

    private readonly clientes$ = new Subject<{ idNegocio: number; primerId: number | null; busqueda: string | null; debounce: boolean }>();

    constructor() {
        effect(() => {
            const ayuda = this.ayuda();
            untracked(() => {
                if (ayuda === '1') {
                    this.ayudaClick();
                }
            });
        });

        effect(() => {
            let busqueda: string | null = this.formFiltrarBusqueda.busqueda().value();
            if (busqueda.trim().length === 0) busqueda = null;

            untracked(() => {
                this.router.navigate([], {
                    relativeTo: this.route,
                    queryParams: { busqueda: busqueda },
                    queryParamsHandling: 'merge',
                    replaceUrl: true,
                });
            });
        });

        effect(() => {
            const idNegocio = this.negocioStore.negocioSeleccionado()?.id;

            let busqueda: string | null = this.busqueda()?.trim() ?? null;
            if (busqueda?.length === 0) busqueda = null;

            const cambioNegocio = idNegocio !== this.ultimoIdNegocio;
            const cambioBusqueda = busqueda !== this.ultimaBusqueda;

            untracked(() => {
                this.ultimoIdNegocio = idNegocio ?? null;
                this.ultimaBusqueda = busqueda;

                this.obteniendoClientes.set(true);
                if (idNegocio && (cambioNegocio || cambioBusqueda)) {
                    this.obtenerClientes(idNegocio, null, busqueda, !cambioNegocio && cambioBusqueda);
                }
            });
        });

        this.clientes$
            .pipe(
                switchMap((parametros) => {
                    this.error.set('');

                    if (parametros.primerId === null) {
                        this.siguienteId.set(null);
                        this.obteniendoClientes.set(true);
                        this.clientes.set([]);
                    } else {
                        this.mostrandoMasClientes.set(true);
                    }

                    const request$ = parametros.debounce
                        ? timer(400).pipe(switchMap(() => this.clienteDao.obtenerVigentes(parametros.idNegocio, parametros.primerId, parametros.busqueda)))
                        : this.clienteDao.obtenerVigentes(parametros.idNegocio, parametros.primerId, parametros.busqueda);

                    return request$.pipe(
                        tap((res: SalClienteObtenerPorPaginacion) => {
                            this.siguienteId.set(res.siguienteId);
                            res.items.forEach((i) => {
                                i.contactos = i.contactos.sort(
                                    (a, b) => (a.idTipoContacto ?? Infinity) - (b.idTipoContacto ?? Infinity) || a.valor.localeCompare(b.valor),
                                );
                            });

                            this.clientes.update((current) => [...current, ...res.items]);
                        }),
                        catchError((err) => {
                            console.error('Error al obtener los clientes', err);
                            this.error.set(getErrorMessage(err) ?? 'Error al obtener los clientes');
                            return EMPTY;
                        }),
                        finalize(() => {
                            if (parametros.primerId === null) {
                                this.obteniendoClientes.set(false);
                            } else {
                                this.mostrandoMasClientes.set(false);
                            }
                        }),
                    );
                }),
                takeUntilDestroyed(this.destroyRef),
            )
            .subscribe();
    }

    obteniendoClientes = signal(false);
    obtenerClientes(idNegocio: number, primerId: number | null, busqueda: string | null, debounce = false) {
        this.clientes$.next({
            idNegocio,
            primerId,
            busqueda,
            debounce,
        });
    }

    mostrandoMasClientes = signal(false);
    mostrarMasClientes() {
        const idNegocio = this.ultimoIdNegocio;
        const primerId = this.siguienteId();

        if (idNegocio && primerId) {
            this.clientes$.next({
                idNegocio,
                primerId,
                busqueda: this.ultimaBusqueda,
                debounce: false,
            });
        }
    }

    haceCuanto(ultimaInteraccion: string | null): string {
        if (!ultimaInteraccion) return 'Sin eventos';

        const fechaUltimaInteraccion = new Date(ultimaInteraccion);
        fechaUltimaInteraccion.setHours(0, 0, 0, 0);

        const ahora = new Date();
        ahora.setHours(0, 0, 0, 0);

        if (fechaUltimaInteraccion > ahora) {
            return this.datePipe.transform(ultimaInteraccion, 'd MMM. yyyy')!;
        }

        const dias = Math.floor((ahora.getTime() - fechaUltimaInteraccion.getTime()) / (1000 * 60 * 60 * 24));
        return dias === 0 ? 'Hoy' : dias === 1 ? 'Ayer' : `Hace ${dias} días`;
    }

    formatearFecha(ultimaInteraccion: string | null): string | null {
        if (!ultimaInteraccion) return null;
        const diaSemana = this.titleCasePipe.transform(this.datePipe.transform(ultimaInteraccion, 'EEEE'));
        return `${diaSemana} ${this.datePipe.transform(ultimaInteraccion, "dd MMM. yyyy 'a las' HH:mm")}`;
    }

    fechaCritica(ultimaInteraccion: string | null) {
        if (!ultimaInteraccion) return false;

        const fechaUltimaInteraccion = new Date(ultimaInteraccion);
        fechaUltimaInteraccion.setHours(0, 0, 0, 0);

        const ahora = new Date();
        ahora.setHours(0, 0, 0, 0);

        if (fechaUltimaInteraccion > ahora) {
            return false;
        }

        const dias = Math.floor((ahora.getTime() - fechaUltimaInteraccion.getTime()) / (1000 * 60 * 60 * 24));
        return dias > 30;
    }

    mostrarFecha(ultimaInteraccion: string | null): boolean {
        if (!ultimaInteraccion) return false;
        return true;
    }

    ayudaRunning = signal<boolean>(false);
    ayudaClick(): void {
        const steps: DriveStep[] = [];

        if (this.ayuda() === '1') {
            steps.push({
                popover: {
                    title: '¡Listo! Llegamos a Mis Clientes',
                    description: 'Ahora que ya estamos en Mis Clientes, te mostraremos sus principales funciones.',
                },
            });
        } else {
            steps.push({
                popover: {
                    title: 'Acá están tus clientes',
                    description: 'Aquí podrás administrar a tus clientes, sus datos de contacto y registrar tus compromisos con ellos.',
                },
            });
        }

        steps.push(
            ...([
                {
                    element: '#cuenta_financiera',
                    popover: {
                        title: 'Primero, tus cuentas',
                        description: 'En la parte superior te mostraremos tus cuentas financieras, con sus respectivos saldos.',
                    },
                },
            ] as DriveStep[]),
        );

        let config: {
            pasos: DriveStep[];
            onFinish?: (element: Element | undefined, step: DriveStep, options: any) => void;
            showProgress?: boolean;
            doneBtnText?: string;
            onNextFromLast?: (element: Element | undefined, step: DriveStep, options: any) => void;
        } = {
            pasos: steps,
            onFinish: () => {
                this.ayudaRunning.set(false);
                if (this.ayuda() === '1') {
                    this.router.navigate(['/ayuda']);
                }
            },
        };

        this.ayudaRunning.set(true);
        this.tourService.iniciarTour(config);
    }
}
