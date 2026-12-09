import { ClienteDao } from '@/app/daos/cliente-dao';
import { getErrorMessage } from '@/app/helpers/error-message';
import { NegocioStore } from '@/app/services/negocio-store';
import { Component, DestroyRef, effect, inject, OnInit, signal, untracked } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { catchError, EMPTY, finalize, Subject, switchMap, tap } from 'rxjs';

@Component({
    imports: [],
    selector: 'app-consulta-clientes',
    styleUrl: './consulta-clientes.scss',
    templateUrl: './consulta-clientes.html',
})
export class ConsultaClientes {
    private readonly destroyRef = inject(DestroyRef);
    private readonly clienteDao = inject(ClienteDao);

    negocioStore = inject(NegocioStore);

    error = signal('');

    private readonly clientes$ = new Subject<{ idNegocio: number; primerId: number | null; busqueda: string | null }>();

    constructor() {
        effect(() => {
            const idNegocio = this.negocioStore.negocioSeleccionado()?.id;
            untracked(() => {
                if (idNegocio) {
                    this.obtenerClientes(idNegocio, null, null);
                }
            });
        });

        this.clientes$
            .pipe(
                switchMap((parametros) => {
                    return this.clienteDao.obtenerVigentes(parametros.idNegocio, parametros.primerId, parametros.busqueda).pipe(
                        tap((res) => {}),
                        catchError((err) => {
                            console.error('Error al obtener los clientes', err);
                            this.error.set(getErrorMessage(err) ?? 'Error al obtener los clientes');
                            return EMPTY;
                        }),
                        finalize(() => {
                            this.obteniendoClientes.set(false);
                        }),
                    );
                }),
                takeUntilDestroyed(this.destroyRef),
            )
            .subscribe();
    }

    obteniendoClientes = signal(false);
    obtenerClientes(idNegocio: number, primerId: number | null, busqueda: string | null) {
        this.clientes$.next({
            idNegocio,
            primerId,
            busqueda,
        });
    }
}
