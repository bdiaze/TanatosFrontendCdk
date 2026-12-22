import { ClienteDao } from '@/app/daos/cliente-dao';
import { ContactoDao } from '@/app/daos/contacto-dao';
import { InteraccionDao } from '@/app/daos/interaccion-dao';
import { TareaDao } from '@/app/daos/tarea-dao';
import { FormatoRut } from '@/app/directives/formato-rut';
import { EntClienteActualizar } from '@/app/entities/others/ent-cliente-actualizar';
import { EntClienteCrear } from '@/app/entities/others/ent-cliente-crear';
import { SalCliente } from '@/app/entities/others/sal-cliente';
import { SalContacto } from '@/app/entities/others/sal-contacto';
import { SalTarea } from '@/app/entities/others/sal-tarea';
import { getErrorMessage } from '@/app/helpers/error-message';
import { formatearRut, validarRut } from '@/app/helpers/rut-helper';
import { TourService } from '@/app/helpers/tour-service';
import { NegocioStore } from '@/app/services/negocio-store';
import { DatePipe, NgClass, TitleCasePipe } from '@angular/common';
import { Component, computed, DestroyRef, effect, inject, signal, untracked } from '@angular/core';
import { takeUntilDestroyed, toSignal } from '@angular/core/rxjs-interop';
import { form, FormField, required, validate } from '@angular/forms/signals';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { NgIcon, provideIcons } from '@ng-icons/core';
import {
    lucideAsterisk,
    lucideClipboardCopy,
    lucideEllipsis,
    lucideMail,
    lucideMailSend,
    lucideMapPin,
    lucidePhone,
    lucidePlus,
    lucideSave,
    lucideSmartphone,
    lucideSquarePen,
    lucideStar,
    lucideStore,
    lucideTimeline,
    lucideTrash,
    lucideTriangleAlert,
    lucideUserRound,
    lucideUsersRound,
    lucideX,
} from '@ng-icons/lucide';
import { HlmAlertImports } from '@spartan-ng/helm/alert';
import { HlmBreadcrumbImports } from '@spartan-ng/helm/breadcrumb';
import { HlmButtonImports } from '@spartan-ng/helm/button';
import { HlmDropdownMenuImports } from '@spartan-ng/helm/dropdown-menu';
import { HlmFieldImports } from '@spartan-ng/helm/field';
import { HlmIcon } from '@spartan-ng/helm/icon';
import { HlmInputGroupImports } from '@spartan-ng/helm/input-group';
import { HlmRadioGroupImports } from '@spartan-ng/helm/radio-group';
import { HlmSkeletonImports } from '@spartan-ng/helm/skeleton';
import { HlmSpinnerImports } from '@spartan-ng/helm/spinner';
import { HlmTooltipImports } from '@spartan-ng/helm/tooltip';
import { HlmH3, HlmH4, HlmP } from '@spartan-ng/helm/typography';
import { DriveStep } from 'driver.js';
import { map } from 'rxjs';
import { Location } from '@angular/common';
import { HlmSeparatorImports } from '@spartan-ng/helm/separator';
import { ModalEliminacion } from '@/app/components/modal-eliminacion/modal-eliminacion';
import { TipoContactoDao } from '@/app/daos/tipo-contacto-dao';
import { SalTipoContacto } from '@/app/entities/others/sal-tipo-contacto';
import { HlmSelectImports } from '@spartan-ng/helm/select';
import { HlmInputImports } from '@spartan-ng/helm/input';
import { EntContactoCrear } from '@/app/entities/others/ent-contacto-crear';
import { formatearCorreo, FormatoCorreo } from '@/app/directives/formato-correo';
import { formatearTelefono, FormatoTelefono } from '@/app/directives/formato-telefono';
import { FormatearTelefonoPipe } from '@/app/pipes/formatear-telefono-pipe';
import { EntContactoActualizar } from '@/app/entities/others/ent-contacto-actualizar';
import { SalInteraccion } from '@/app/entities/others/sal-interaccion';
import { TipoInteraccionDao } from '@/app/daos/tipo-interaccion-dao';
import { HlmDatePickerImports, provideHlmDatePickerConfig } from '@spartan-ng/helm/date-picker';
import { ModalInteraccion } from '../modal-interaccion/modal-interaccion';

@Component({
    imports: [
        HlmP,
        HlmH3,
        HlmH4,
        HlmIcon,
        NgIcon,
        HlmBreadcrumbImports,
        HlmButtonImports,
        HlmInputGroupImports,
        HlmSkeletonImports,
        HlmDropdownMenuImports,
        HlmTooltipImports,
        RouterLink,
        FormField,
        HlmFieldImports,
        FormatoRut,
        FormatoCorreo,
        FormatoTelefono,
        HlmRadioGroupImports,
        HlmSpinnerImports,
        HlmAlertImports,
        NgClass,
        HlmSeparatorImports,
        ModalEliminacion,
        HlmSelectImports,
        HlmInputImports,
        FormatearTelefonoPipe,
        HlmDatePickerImports,
        ModalInteraccion,
        DatePipe,
        TitleCasePipe,
    ],
    selector: 'app-detalle-cliente',
    styleUrl: './detalle-cliente.scss',
    templateUrl: './detalle-cliente.html',
    providers: [
        provideIcons({
            lucideUsersRound,
            lucideUserRound,
            lucideAsterisk,
            lucideStore,
            lucideSave,
            lucideTriangleAlert,
            lucideTrash,
            lucidePhone,
            lucidePlus,
            lucideMail,
            lucideX,
            lucideSmartphone,
            lucideClipboardCopy,
            lucideStar,
            lucideEllipsis,
            lucideMailSend,
            lucideTimeline,
            lucideMapPin,
            lucideSquarePen,
        }),
        FormatearTelefonoPipe,
        DatePipe,
        TitleCasePipe,
        provideHlmDatePickerConfig({
            autoCloseOnSelect: true,
            formatDate: (date: Date) => {
                return new Intl.DateTimeFormat('es-CL', {
                    day: 'numeric',
                    month: 'short',
                    year: 'numeric',
                }).format(date);
            },
        }),
    ],
})
export class DetalleCliente {
    private readonly destroyRef = inject(DestroyRef);
    private readonly clienteDao = inject(ClienteDao);
    private readonly tipoContactoDao = inject(TipoContactoDao);
    private readonly contactoDao = inject(ContactoDao);
    private readonly tipoInteraccionDao = inject(TipoInteraccionDao);
    private readonly interaccionDao = inject(InteraccionDao);
    private readonly tareaDao = inject(TareaDao);

    negocioStore = inject(NegocioStore);
    private location = inject(Location);

    private readonly formatearTelefonoPipe = inject(FormatearTelefonoPipe);
    private readonly datePipe = inject(DatePipe);
    private readonly titleCasePipe = inject(TitleCasePipe);

    error = signal('');
    errorContacto = signal('');
    errorInteraccion = signal('');

    private readonly tourService = inject(TourService);
    readonly router = inject(Router);

    private readonly route = inject(ActivatedRoute);
    private readonly idClienteRuta = toSignal(this.route.paramMap.pipe(map((p) => p.get('idCliente'))), { initialValue: null });
    private readonly idClienteInterno = signal<string | null>(null);
    private readonly idCliente = computed(() => this.idClienteInterno() ?? this.idClienteRuta());
    private readonly ayuda = toSignal(this.route.queryParamMap.pipe(map((p) => p.get('ayuda'))));

    protected readonly encodeURIComponent = encodeURIComponent;
    protected readonly Number = Number;

    tiposContactos = signal<SalTipoContacto[]>([]);

    cliente = signal<SalCliente | null>(null);
    subclientes = signal<SalCliente[]>([]);
    contactos = signal<SalContacto[]>([]);
    interacciones = signal<SalInteraccion[]>([]);
    tareas = signal<SalTarea[]>([]);

    idNegocioInicial: number | null = null;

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
            const idCliente = this.idCliente();
            untracked(() => {
                if (idCliente) {
                    this.consultarTiposContactos();
                }
            });
        });

        effect(() => {
            const idNegocio = this.negocioStore.negocioSeleccionado()?.id;
            const idClienteRuta = this.idClienteRuta();
            untracked(() => {
                if (idClienteRuta) {
                    this.consultandoCliente.set(true);
                    if (idNegocio) {
                        if (!this.idNegocioInicial) {
                            this.idNegocioInicial = idNegocio;
                        } else if (this.idNegocioInicial !== idNegocio) {
                            this.router.navigateByUrl('/mis-clientes');
                            return;
                        }

                        this.consultarCliente(idNegocio, Number(idClienteRuta));
                        this.consultarInteracciones(idNegocio, Number(idClienteRuta));
                    }
                }
            });
        });

        effect(() => {
            const cliente = this.cliente();
            untracked(() => {
                this.inputCliente.update((current) => ({
                    ...current,
                    tipoPersona: cliente?.tipoPersona ?? 1,
                    rut: formatearRut(cliente?.rut ?? ''),
                    nombre: cliente?.nombre ?? '',
                    observacion: cliente?.observacion ?? '',
                }));
            });
        });

        effect(() => {
            const idTipoContacto = this.formContacto.idTipoContacto().value();
            untracked(() => {
                const valor = this.formContacto.valor().value();
                if (idTipoContacto === 1) {
                    this.formContacto.valor().value.set(formatearCorreo(valor));
                } else if (idTipoContacto === 2) {
                    this.formContacto.valor().value.set(formatearTelefono(valor));
                }
                this.formContacto().reset();
            });
        });

        this.destroyRef.onDestroy(() => {
            clearTimeout(this.timeout);
        });
    }

    titulo = computed(() => {
        if (!this.idCliente()) {
            return 'Nuevo Cliente';
        }
        if (this.cliente()?.nombre) return this.cliente()?.nombre;
        return 'Información del Cliente';
    });

    inputCliente = signal({ tipoPersona: 1, rut: '', nombre: '', observacion: '' });
    formCliente = form(this.inputCliente, (path) => {
        required(path.tipoPersona, { message: 'Debes seleccionar el tipo de persona.' });
        required(path.nombre, {
            message: ({ valueOf }) => {
                const tipoPersona = valueOf(path.tipoPersona);
                return `Debes indicar ${tipoPersona === 1 ? 'el nombre' : 'la razón social'} del cliente.`;
            },
        });
        validate(path.nombre, ({ value, valueOf }) => {
            if (!value()?.trim()) {
                const tipoPersona = valueOf(path.tipoPersona);
                return {
                    kind: 'required',
                    message: `Debes indicar ${tipoPersona === 1 ? 'el nombre' : 'la razón social'} del cliente.`,
                };
            }

            return null;
        });
        validate(path.rut, ({ value, valueOf }) => {
            const rut = value();
            const tipoPersona = valueOf(path.tipoPersona);

            if (!rut) return;
            if (!validarRut(rut)) {
                return {
                    kind: 'rut',
                    message: `El ${tipoPersona === 1 ? 'RUN' : 'RUT'} es inválido.`,
                };
            }
            return;
        });
    });

    inputContacto = signal({ idTipoContacto: 1, valor: '' });
    formContacto = form(this.inputContacto, (path) => {
        required(path.idTipoContacto, { message: 'Debes seleccionar el tipo de contacto.' });
        validate(path.idTipoContacto, ({ value }) => {
            const tiposContactos = this.tiposContactos();
            if (!tiposContactos.some((c) => c.id === value())) {
                return {
                    kind: 'idTipoContacto',
                    message: 'El tipo de contacto es inválido.',
                };
            }
            return null;
        });
        required(path.valor, {
            message: ({ valueOf }) => {
                const idTipoContacto = valueOf(path.idTipoContacto);
                if (idTipoContacto === 1) return 'Debes indicar el correo electrónico.';
                if (idTipoContacto === 2) return 'Debes indicar el número de teléfono.';
                if (idTipoContacto === 3) return 'Debes indicar la dirección.';
                return 'Debes indicar la información de contacto.';
            },
        });
        validate(path.valor, ({ value, valueOf }) => {
            const idTipoContacto = valueOf(path.idTipoContacto);
            const tipoContacto = this.tiposContactos().find((c) => c.id === idTipoContacto);
            if (!tipoContacto?.regexValidacion) {
                return null;
            }

            let valor = value();
            if (tipoContacto.id === 2) {
                valor = valor.replaceAll(' ', '');
            }

            if (!new RegExp(tipoContacto.regexValidacion).test(valor)) {
                return {
                    kind: 'valor',
                    message:
                        idTipoContacto === 1
                            ? 'El formato del correo electrónico es inválido.'
                            : idTipoContacto === 2
                              ? 'El formato del teléfono es inválido.'
                              : `El formato es inválido.`,
                };
            }
            return null;
        });
    });

    consultandoCliente = signal(false);
    consultarCliente(idNegocio: number, idCliente: number) {
        this.consultandoCliente.set(true);
        this.error.set('');
        this.cliente.set(null);

        this.clienteDao
            .obtenerPorId(idNegocio, idCliente)
            .pipe(takeUntilDestroyed(this.destroyRef))
            .subscribe({
                next: (res: SalCliente) => {
                    this.cliente.set(res);
                    const sorted = res.contactos.sort(
                        (a, b) =>
                            Number(b.principal) - Number(a.principal) ||
                            (a.idTipoContacto ?? Infinity) - (b.idTipoContacto ?? Infinity) ||
                            a.valor.localeCompare(b.valor),
                    );
                    this.contactos.set(sorted);
                },
                error: (err) => {
                    console.error('Error al obtener la información del cliente', err);
                    this.error.set(getErrorMessage(err) ?? 'Error al obtener la información del cliente');
                },
            })
            .add(() => {
                this.consultandoCliente.set(false);
            });
    }

    guardandoCliente = signal(false);
    guardarCliente() {
        if (this.formCliente().invalid()) {
            this.formCliente().markAsTouched();
            return;
        }

        const idNegocio = this.negocioStore.negocioSeleccionado()?.id;
        if (!idNegocio) return;

        this.guardandoCliente.set(true);
        this.error.set('');

        const tipoPersona = this.formCliente.tipoPersona().value();
        let nombre = this.formCliente.nombre().value().trim();
        let rut: string | null = this.formCliente.rut().value().trim();
        rut = rut.replace(/\./g, '').replace(/-/g, '').toUpperCase();
        if (rut.length === 0) rut = null;
        let observacion: string | null = this.formCliente.observacion().value().trim();
        if (observacion.length === 0) observacion = null;

        if (!this.idCliente()) {
            this.clienteDao
                .crear(idNegocio, {
                    tipoPersona: tipoPersona,
                    tipoCliente: 1,
                    rut: rut,
                    nombre: nombre,
                    idClientePadre: null,
                    observacion: observacion,
                } as EntClienteCrear)
                .subscribe({
                    next: async (res: SalCliente) => {
                        this.location.replaceState(`/cliente/${res.id}`);
                        this.idClienteInterno.set(res.id.toString());
                        this.cliente.set(res);
                        this.mostrarCambiosClienteGuardados();
                    },
                    error: (err) => {
                        console.error('Error al crear al cliente', err);
                        this.error.set(getErrorMessage(err) ?? 'Error al crear al cliente');
                        this.consultandoCliente.set(false);
                    },
                })
                .add(() => {
                    this.guardandoCliente.set(false);
                });
        } else {
            this.clienteDao
                .actualizar(idNegocio, {
                    id: Number(this.idCliente()!),
                    tipoPersona: tipoPersona,
                    rut: rut,
                    nombre: nombre,
                    observacion: observacion,
                } as EntClienteActualizar)
                .subscribe({
                    next: async (res: SalCliente) => {
                        this.cliente.set(res);
                        this.mostrarCambiosClienteGuardados();
                    },
                    error: (err) => {
                        console.error('Error al actualizar la información del cliente', err);
                        this.error.set(getErrorMessage(err) ?? 'Error al actualizar la información del cliente');
                    },
                })
                .add(() => {
                    this.guardandoCliente.set(false);
                });
        }
    }

    tipoContactoSeleccionado = computed(() => {
        const id = this.formContacto.idTipoContacto().value();
        return this.tiposContactos().find((t) => t.id === id) ?? null;
    });

    tipoContactoToString = (id: number) => this.tiposContactos().find((t) => t.id === id)?.nombre || '';

    consultandoTiposContactos = signal(false);
    consultarTiposContactos() {
        this.consultandoTiposContactos.set(true);
        this.errorContacto.set('');

        this.tipoContactoDao
            .obtenerVigentes()
            .subscribe({
                next: (res) => {
                    const sorted = res.sort((a, b) => a.id - b.id);
                    this.tiposContactos.set(sorted);
                },
                error: (err) => {
                    console.error('Error al obtener los tipos de contactos', err);
                    this.errorContacto.set(getErrorMessage(err) ?? 'Error al obtener los tipos de contactos');
                },
            })
            .add(() => {
                this.consultandoTiposContactos.set(false);
            });
    }

    guardandoContacto = signal(false);
    guardarContacto() {
        if (this.formContacto().invalid()) {
            this.formContacto().markAsTouched();
            return;
        }

        const idNegocio = this.negocioStore.negocioSeleccionado()?.id;
        if (!idNegocio) return;

        const idCliente = this.idCliente();
        if (!idCliente) return;

        this.guardandoContacto.set(true);
        this.errorContacto.set('');

        const idTipoContacto = this.formContacto.idTipoContacto().value();
        let valor = this.formContacto.valor().value().trim();
        if (idTipoContacto === 2) valor = valor.replaceAll(' ', '');

        this.contactoDao
            .crear(idNegocio, Number(idCliente), { idTipoContacto, valor, principal: false } as EntContactoCrear)
            .subscribe({
                next: (res) => {
                    this.contactos.update((actual) => {
                        const sorted = [...actual, res].sort(
                            (a, b) =>
                                Number(b.principal) - Number(a.principal) ||
                                (a.idTipoContacto ?? Infinity) - (b.idTipoContacto ?? Infinity) ||
                                a.valor.localeCompare(b.valor),
                        );
                        return sorted;
                    });
                    this.formContacto.valor().value.set('');
                    this.formContacto().reset();
                },
                error: (err) => {
                    console.error('Error al crear nuevos datos de contacto del cliente', err);
                    this.errorContacto.set(getErrorMessage(err) ?? 'Error al crear nuevos datos de contacto del cliente');
                },
            })
            .add(() => {
                this.guardandoContacto.set(false);
            });
    }

    cambiandoPrincipalContacto = signal(false);
    cambiarPrincipalContacto(contacto: SalContacto) {
        const idNegocio = this.negocioStore.negocioSeleccionado()?.id;
        if (!idNegocio) return;

        const idCliente = this.idCliente();
        if (!idCliente) return;

        this.cambiandoPrincipalContacto.set(true);
        this.errorContacto.set('');

        this.contactoSeleccionado.set(contacto);

        this.contactoDao
            .actualizar(idNegocio, Number(idCliente), {
                id: contacto.id,
                idTipoContacto: contacto.idTipoContacto,
                valor: contacto.valor,
                principal: !contacto.principal,
            } as EntContactoActualizar)
            .subscribe({
                next: (res) => {
                    this.contactos.update((contactos) => {
                        return contactos
                            .map((c) => (c.id === res.id ? res : c))
                            .sort(
                                (a, b) =>
                                    Number(b.principal) - Number(a.principal) ||
                                    (a.idTipoContacto ?? Infinity) - (b.idTipoContacto ?? Infinity) ||
                                    a.valor.localeCompare(b.valor),
                            );
                    });
                },
                error: (err) => {
                    console.error('Error al marcar/desmarcar el contacto como preferido', err);
                    this.errorContacto.set(getErrorMessage(err) ?? 'Error al marcar/desmarcar el contacto como preferido');
                },
            })
            .add(() => {
                this.cambiandoPrincipalContacto.set(false);
            });
    }

    consultandoInteracciones = signal(false);
    consultarInteracciones(idNegocio: number, idCliente: number) {
        this.consultandoInteracciones.set(false);
        this.errorInteraccion.set('');

        this.interaccionDao
            .obtenerVigentesPorCliente(idNegocio, idCliente)
            .subscribe({
                next: (res) => {
                    const sorted = res.sort((a, b) => Date.parse(b.fechaInteraccion) - Date.parse(a.fechaInteraccion) || b.id - a.id);
                    this.interacciones.set(sorted);
                },
                error: (err) => {
                    console.error('Error al consultar el historial de actividades', err);
                    this.errorInteraccion.set(getErrorMessage(err) ?? 'Error al consultar el historial de actividades');
                },
            })
            .add(() => {
                this.consultandoInteracciones.set(false);
            });
    }

    cambiosClienteGuardados = signal(false);
    private timeout?: ReturnType<typeof setTimeout>;
    mostrarCambiosClienteGuardados() {
        clearTimeout(this.timeout);

        this.cambiosClienteGuardados.set(true);

        this.timeout = setTimeout(() => {
            this.cambiosClienteGuardados.set(false);
        }, 3000);
    }

    showModalCrearInteraccion = signal(false);
    openModalCrearInteraccion() {
        this.showModalCrearInteraccion.set(true);
    }
    closeModalCrearInteraccion() {
        this.showModalCrearInteraccion.set(false);
    }

    interaccionSeleccionado = signal<SalInteraccion | null>(null);

    showModalEditarInteraccion = signal(false);
    openModalEditarInteraccion(interaccion: SalInteraccion) {
        this.interaccionSeleccionado.set(interaccion);
        this.showModalEditarInteraccion.set(true);
    }
    closeModalEditarInteraccion() {
        this.showModalEditarInteraccion.set(false);
        this.interaccionSeleccionado.set(null);
    }

    cambioInteraccion(interaccion: SalInteraccion | null) {
        if (!interaccion) return;

        this.interacciones.update((lista) => {
            const index = lista.findIndex((x) => x.id === interaccion.id);
            const actualizada = [...lista];

            if (index !== -1) {
                actualizada[index] = interaccion;
            } else {
                actualizada.push(interaccion);
            }

            return actualizada.sort((a, b) => new Date(b.fechaInteraccion).getTime() - new Date(a.fechaInteraccion).getTime() || b.id - a.id);
        });
    }

    showModalEliminarInteraccion = signal(false);
    openModalEliminarInteraccion(interaccion: SalInteraccion) {
        this.interaccionSeleccionado.set(interaccion);
        this.showModalEliminarInteraccion.set(true);
    }

    closeModalEliminarInteraccion() {
        this.showModalEliminarInteraccion.set(false);
        this.interaccionSeleccionado.set(null);
    }

    eliminandoInteraccion = signal(false);
    eliminarInteraccion(interaccion: SalInteraccion) {
        const idNegocio = this.negocioStore.negocioSeleccionado()?.id;
        if (!idNegocio) return;

        const idCliente = this.idCliente();
        if (!idCliente) return;

        this.eliminandoInteraccion.set(true);
        this.errorInteraccion.set('');

        this.interaccionDao
            .eliminar(idNegocio, Number(idCliente), interaccion.id)
            .subscribe({
                next: () => {
                    this.interacciones.update((items) => items.filter((item) => item.id !== interaccion.id));
                },
                error: (err) => {
                    console.error('Error al eliminar el evento', err);
                    this.errorContacto.set(getErrorMessage(err) ?? 'Error al eliminar el evento');
                },
            })
            .add(() => {
                this.eliminandoInteraccion.set(false);
            });
        this.showModalEliminarInteraccion.set(false);
    }

    showModalEliminarContacto = signal(false);
    contactoSeleccionado = signal<SalContacto | null>(null);
    openModalEliminarContacto(contacto: SalContacto) {
        this.contactoSeleccionado.set(contacto);
        this.showModalEliminarContacto.set(true);
    }

    closeModalEliminarContacto() {
        this.showModalEliminarContacto.set(false);
        this.contactoSeleccionado.set(null);
    }

    eliminandoContacto = signal(false);
    eliminarContacto(contacto: SalContacto) {
        const idNegocio = this.negocioStore.negocioSeleccionado()?.id;
        if (!idNegocio) return;

        const idCliente = this.idCliente();
        if (!idCliente) return;

        this.eliminandoContacto.set(true);
        this.errorContacto.set('');

        this.contactoDao
            .eliminar(idNegocio, Number(idCliente), contacto.id)
            .subscribe({
                next: () => {
                    this.contactos.update((items) => items.filter((item) => item.id !== contacto.id));
                },
                error: (err) => {
                    console.error('Error al eliminar el contacto', err);
                    this.errorContacto.set(getErrorMessage(err) ?? 'Error al eliminar el contacto');
                },
            })
            .add(() => {
                this.eliminandoContacto.set(false);
            });
        this.showModalEliminarContacto.set(false);
    }

    showModalEliminar = signal(false);
    openModalEliminar() {
        this.showModalEliminar.set(true);
    }

    closeModalEliminar() {
        this.showModalEliminar.set(false);
    }

    eliminandoCliente = signal(false);
    eliminarCliente(cliente: SalCliente) {
        const idNegocio = this.negocioStore.negocioSeleccionado()?.id;
        if (!idNegocio) return;

        this.eliminandoCliente.set(true);
        this.error.set('');

        this.clienteDao
            .eliminar(idNegocio, cliente.id)
            .subscribe({
                next: () => {
                    this.router.navigate(['/mis-clientes']);
                },
                error: (err) => {
                    console.error('Error al eliminar al cliente', err);
                    this.error.set(getErrorMessage(err) ?? 'Error al eliminar al cliente');
                },
            })
            .add(() => {
                this.eliminandoCliente.set(false);
            });
        this.showModalEliminar.set(false);
    }

    procesandoAccion = computed(() => {
        return (
            this.guardandoCliente() ||
            this.eliminandoCliente() ||
            this.guardandoContacto() ||
            this.eliminandoContacto() ||
            this.cambiandoPrincipalContacto() ||
            this.eliminandoInteraccion()
        );
    });

    copiarPortapapeles(texto: string) {
        navigator.clipboard.writeText(texto);
    }

    valorContactoFormateado(contacto: SalContacto) {
        if (!contacto) return '';
        if (contacto.idTipoContacto === 2) {
            return this.formatearTelefonoPipe.transform(contacto.valor);
        }
        return contacto.valor;
    }

    valorContactoRelacionadoFormateado(interaccion: SalInteraccion | null) {
        if (!interaccion) return '';
        if (interaccion.idTipoContactoContactoRelacionado === 2) {
            return this.formatearTelefonoPipe.transform(interaccion.valorContactoRelacionado);
        }
        return interaccion.valorContactoRelacionado;
    }

    haceCuanto(fechaInteraccion: string): string {
        const fecha = new Date(fechaInteraccion);
        fecha.setHours(0, 0, 0, 0);

        const ahora = new Date();
        ahora.setHours(0, 0, 0, 0);

        if (fecha > ahora) {
            return this.datePipe.transform(fecha, 'd MMM. yyyy')!;
        }

        const dias = Math.floor((ahora.getTime() - fecha.getTime()) / (1000 * 60 * 60 * 24));
        if (dias === 0) {
            return `Hoy a las ${this.datePipe.transform(fechaInteraccion, 'HH:mm')}`;
        }

        if (dias === 1) {
            return `Ayer a las ${this.datePipe.transform(fechaInteraccion, 'HH:mm')}`;
        }

        return `Hace ${dias} días`;
    }

    formatoFecha(fechaInteraccion: string) {
        const dia = this.titleCasePipe.transform(this.datePipe.transform(fechaInteraccion, 'EEEE'));
        return `${dia} ${this.datePipe.transform(fechaInteraccion, "d MMM. yyyy 'a las' HH:mm")}`;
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
