import { ContactoDao } from '@/app/daos/contacto-dao';
import { InteraccionDao } from '@/app/daos/interaccion-dao';
import { TipoInteraccionDao } from '@/app/daos/tipo-interaccion-dao';
import { EntInteraccionActualizar } from '@/app/entities/others/ent-interaccion-actualizar';
import { EntInteraccionCrear } from '@/app/entities/others/ent-interaccion-crear';
import { SalContacto } from '@/app/entities/others/sal-contacto';
import { SalInteraccion } from '@/app/entities/others/sal-interaccion';
import { SalTipoInteraccion } from '@/app/entities/others/sal-tipo-interaccion';
import { getErrorMessage } from '@/app/helpers/error-message';
import { FormatearTelefonoPipe } from '@/app/pipes/formatear-telefono-pipe';
import { NegocioStore } from '@/app/services/negocio-store';
import { DatePipe, NgClass } from '@angular/common';
import {
    Component,
    computed,
    DestroyRef,
    effect,
    ElementRef,
    HostListener,
    inject,
    input,
    OnDestroy,
    OnInit,
    output,
    signal,
    untracked,
    ViewChild,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { form, FormField, required, validate } from '@angular/forms/signals';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucideChevronDown, lucideCircleAlert, lucideCircleCheck, lucideTimeline } from '@ng-icons/lucide';
import { HlmAlertImports } from '@spartan-ng/helm/alert';
import { HlmButtonImports } from '@spartan-ng/helm/button';
import { HlmButtonGroupImports } from '@spartan-ng/helm/button-group';
import { HlmCardImports } from '@spartan-ng/helm/card';
import { HlmDatePickerImports, provideHlmDatePickerConfig } from '@spartan-ng/helm/date-picker';
import { HlmDropdownMenuImports } from '@spartan-ng/helm/dropdown-menu';
import { HlmFieldImports } from '@spartan-ng/helm/field';
import { HlmIcon } from '@spartan-ng/helm/icon';
import { HlmInputImports } from '@spartan-ng/helm/input';
import { HlmInputGroupImports } from '@spartan-ng/helm/input-group';
import { HlmLabelImports } from '@spartan-ng/helm/label';
import { HlmSelectImports } from '@spartan-ng/helm/select';
import { HlmSeparatorImports } from '@spartan-ng/helm/separator';
import { HlmSkeletonImports } from '@spartan-ng/helm/skeleton';
import { HlmSpinnerImports } from '@spartan-ng/helm/spinner';
import { HlmH4, HlmP } from '@spartan-ng/helm/typography';

@Component({
    imports: [
        HlmCardImports,
        HlmIcon,
        NgIcon,
        HlmInputImports,
        HlmLabelImports,
        HlmFieldImports,
        HlmSeparatorImports,
        HlmInputGroupImports,
        HlmButtonGroupImports,
        HlmSkeletonImports,
        HlmSpinnerImports,
        HlmAlertImports,
        HlmButtonImports,
        HlmDatePickerImports,
        HlmSelectImports,
        NgClass,
        HlmP,
        HlmH4,
        HlmDropdownMenuImports,
        FormField,
        FormatearTelefonoPipe,
    ],
    selector: 'app-modal-interaccion',
    styleUrl: './modal-interaccion.scss',
    templateUrl: './modal-interaccion.html',
    providers: [
        provideIcons({
            lucideCircleAlert,
            lucideCircleCheck,
            lucideChevronDown,
            lucideTimeline,
        }),
        provideHlmDatePickerConfig({
            autoCloseOnSelect: true,
            formatDate: (date: Date) => {
                const dia = new Intl.DateTimeFormat('es-CL', {
                    day: 'numeric',
                }).format(date);
                const mes = new Intl.DateTimeFormat('es-CL', {
                    month: 'short',
                }).format(date);
                const anno = new Intl.DateTimeFormat('es-CL', {
                    year: 'numeric',
                }).format(date);
                return `${dia} ${mes} ${anno}`;
            },
        }),
        FormatearTelefonoPipe,
    ],
})
export class ModalInteraccion implements OnInit, OnDestroy {
    idCliente = input.required<number>();
    interaccion = input<SalInteraccion | null>(null);
    notificarCambio = output<SalInteraccion | null>();
    cerrar = output<void>();

    private readonly destroyRef = inject(DestroyRef);
    private readonly tipoInteraccionDao = inject(TipoInteraccionDao);
    private readonly interaccionDao = inject(InteraccionDao);
    private readonly contactoDao = inject(ContactoDao);

    private readonly negocioStore = inject(NegocioStore);

    private readonly formatearTelefonoPipe = inject(FormatearTelefonoPipe);

    tiposInteracciones = signal<SalTipoInteraccion[]>([]);
    error = signal('');

    titulo = computed(() => {
        if (this.interaccion()) {
            return 'Modificar Evento:';
        }
        return 'Nuevo Evento:';
    });

    inputInteraccion = signal({
        idClienteRelacionado: null as number | null,
        idContactoRelacionado: 0,
        idTipoInteraccion: 5 as number | null,
        fechaInteraccion: new Date(),
        horaInteraccion: this.extraerHora(),
        detalle: '',
    });
    formInteraccion = form(this.inputInteraccion, (path) => {
        required(path.idTipoInteraccion, { message: 'Debes indicar por qué medio fue el evento.' });
        validate(path.idTipoInteraccion, ({ value }) => {
            const tiposInteracciones = this.tiposInteracciones();
            if (!tiposInteracciones.some((c) => c.id === value())) {
                return {
                    kind: 'idTipoInteraccion',
                    message: 'El tipo de interacción es inválida.',
                };
            }
            return null;
        });
        required(path.fechaInteraccion, { message: 'Debes indicar cuándo fue el evento.' });
        validate(path.horaInteraccion, ({ value }) => {
            const hora = value();
            if (!hora) {
                return {
                    kind: 'horaInteraccion',
                    message: 'Debes indicar cuándo fue el evento.',
                };
            }

            const partes = hora.split(':');
            if (partes.length !== 2) {
                return {
                    kind: 'horaInteraccion',
                    message: 'La hora debe contener horas y minutos.',
                };
            }

            const [hh, mm] = partes.map(Number);
            if (
                !partes.every((p) => p.trim() !== '' && !Number.isNaN(Number(p))) ||
                !Number.isInteger(hh) ||
                !Number.isInteger(mm) ||
                hh < 0 ||
                hh > 23 ||
                mm < 0 ||
                mm > 59
            ) {
                return {
                    kind: 'horaInteraccion',
                    message: 'Debes ingresar una hora válida.',
                };
            }

            return null;
        });
        validate(path.detalle, ({ value }) => {
            if (!value().trim()) {
                return {
                    kind: 'detalle',
                    message: 'Debes indicar en qué consistió el evento.',
                };
            }
            return null;
        });
    });

    errorFormulario = computed(() => {
        if (
            this.formInteraccion.idClienteRelacionado().touched() &&
            this.formInteraccion.idClienteRelacionado().invalid() &&
            this.formInteraccion.idClienteRelacionado().errors().length > 0
        ) {
            return this.formInteraccion.idClienteRelacionado().errors()[0].message;
        } else if (
            this.formInteraccion.idContactoRelacionado().touched() &&
            this.formInteraccion.idContactoRelacionado().invalid() &&
            this.formInteraccion.idContactoRelacionado().errors().length > 0
        ) {
            return this.formInteraccion.idContactoRelacionado().errors()[0].message;
        } else if (
            this.formInteraccion.idTipoInteraccion().touched() &&
            this.formInteraccion.idTipoInteraccion().invalid() &&
            this.formInteraccion.idTipoInteraccion().errors().length > 0
        ) {
            return this.formInteraccion.idTipoInteraccion().errors()[0].message;
        } else if (
            this.formInteraccion.fechaInteraccion().touched() &&
            this.formInteraccion.fechaInteraccion().invalid() &&
            this.formInteraccion.fechaInteraccion().errors().length > 0
        ) {
            return this.formInteraccion.fechaInteraccion().errors()[0].message;
        } else if (
            this.formInteraccion.horaInteraccion().touched() &&
            this.formInteraccion.horaInteraccion().invalid() &&
            this.formInteraccion.horaInteraccion().errors().length > 0
        ) {
            return this.formInteraccion.horaInteraccion().errors()[0].message;
        } else if (this.formInteraccion.detalle().touched() && this.formInteraccion.detalle().invalid() && this.formInteraccion.detalle().errors().length > 0) {
            return this.formInteraccion.detalle().errors()[0].message;
        }
        return '';
    });

    constructor() {
        effect(() => {
            const idNegocio = this.negocioStore.negocioSeleccionado()?.id;
            untracked(() => {
                if (idNegocio) {
                    this.consultarTiposInteracciones();
                }
            });
        });

        effect(() => {
            const idNegocio = this.negocioStore.negocioSeleccionado()?.id;
            const idCliente = this.idCliente();
            untracked(() => {
                if (idNegocio && idCliente) {
                    this.consultarContactos(idNegocio, idCliente);
                }
            });
        });

        effect(() => {
            const contactosMostrar = this.contactosMostrar();
            untracked(() => {
                const idContactoRelacionado = this.formInteraccion.idContactoRelacionado().value();
                if (!contactosMostrar.some((c) => c.id === idContactoRelacionado)) {
                    this.formInteraccion.idContactoRelacionado().value.set(0);
                }
            });
        });

        effect(() => {
            const interaccion = this.interaccion();
            untracked(() => {
                if (interaccion) {
                    const fecha = new Date(interaccion.fechaInteraccion);

                    this.formInteraccion.idClienteRelacionado().value.set(interaccion.idClienteRelacionado);
                    this.formInteraccion.idContactoRelacionado().value.set(interaccion.idContactoRelacionado ?? 0);
                    this.formInteraccion.idTipoInteraccion().value.set(interaccion.idTipoInteraccion);
                    this.formInteraccion.fechaInteraccion().value.set(fecha);
                    this.formInteraccion.horaInteraccion().value.set(this.extraerHora(fecha));
                    this.formInteraccion.detalle().value.set(interaccion.detalle);
                }
            });
        });
    }

    ngOnInit(): void {
        document.body.classList.add('overflow-hidden!', 'md:pr-1.25');
    }

    ngOnDestroy(): void {
        document.body.classList.remove('overflow-hidden!', 'md:pr-1.25');
    }

    tipoInteraccionToString = (id: number) => this.tiposInteracciones().find((t) => t.id === id)?.nombre || '';

    consultandoTiposInteracciones = signal(false);
    consultarTiposInteracciones() {
        this.consultandoTiposInteracciones.set(true);
        this.error.set('');

        this.tipoInteraccionDao
            .obtenerVigentes()
            .pipe(takeUntilDestroyed(this.destroyRef))
            .subscribe({
                next: (res) => {
                    const sorted = res.sort((a, b) => a.id - b.id);
                    this.tiposInteracciones.set(sorted);
                },
                error: (err) => {
                    console.error('Error al obtener los tipos de interacciones', err);
                    this.error.set(getErrorMessage(err) ?? 'Error al obtener los tipos de interacciones');
                },
            })
            .add(() => {
                this.consultandoTiposInteracciones.set(false);
            });
    }

    contactoToString = (id: number) => {
        if (id === 0) return 'Sin especificar';

        const contacto = this.contactos().find((t) => t.id === id);
        if (!contacto) return '';

        if (contacto.idTipoContacto === 2) return this.formatearTelefonoPipe.transform(contacto.valor);
        return contacto.valor;
    };

    contactos = signal<SalContacto[]>([]);
    contactosMostrar = computed(() => {
        const contactos = this.contactos();
        const idTipoInteraccion = this.formInteraccion.idTipoInteraccion().value();

        if (idTipoInteraccion) {
            // Si es presencial, solo se muestran direcciones...
            if (idTipoInteraccion === 1) {
                return contactos.filter((c) => c.idTipoContacto === 3 /* Dirección */);
            }

            // Si es correo electrónico, solo se muestran direcciones de correo electrónico...
            if (idTipoInteraccion === 2) {
                return contactos.filter((c) => c.idTipoContacto === 1 /* Correo Electrónico */);
            }

            // Si es llamada, mensaje de texto o WhatsApp, solo se muestran números de teléfono...
            if ([3, 4, 5].includes(idTipoInteraccion)) {
                return contactos.filter((c) => c.idTipoContacto === 2 /* Teléfono */);
            }

            // Si es videollamada, solo se muestran correos o números de teléfono...
            if (idTipoInteraccion === 6) {
                return contactos.filter((c) => c.idTipoContacto !== null && [1, 2].includes(c.idTipoContacto));
            }
        }

        return contactos;
    });

    consultandoContactos = signal(false);
    consultarContactos(idNegocio: number, idCliente: number) {
        this.consultandoContactos.set(true);
        this.error.set('');

        this.contactoDao
            .obtenerVigentesPorCliente(idNegocio, idCliente)
            .subscribe({
                next: (res) => {
                    const sorted = res.sort(
                        (a, b) =>
                            Number(b.principal) - Number(a.principal) ||
                            (a.idTipoContacto ?? Infinity) - (b.idTipoContacto ?? Infinity) ||
                            a.valor.localeCompare(b.valor),
                    );
                    this.contactos.set(sorted);
                },
                error: (err) => {
                    console.error('Error al obtener los datos de contacto', err);
                    this.error.set(getErrorMessage(err) ?? 'Error al obtener los datos de contacto');
                },
            })
            .add(() => {
                this.consultandoContactos.set(false);
            });
    }

    confirmando = signal(false);
    clickConfirmar() {
        if (this.formInteraccion().invalid()) {
            this.formInteraccion().markAsTouched();
            return;
        }

        const idNegocio = this.negocioStore.negocioSeleccionado()?.id;
        if (!idNegocio) return;

        const idCliente = this.idCliente();
        if (!idCliente) return;

        this.confirmando.set(true);
        this.error.set('');

        const idClienteRelacionado = this.formInteraccion.idClienteRelacionado().value();
        let idContactoRelacionado: number | null = this.formInteraccion.idContactoRelacionado().value();
        if (!idContactoRelacionado) idContactoRelacionado = null;
        const idTipoInteraccion = this.formInteraccion.idTipoInteraccion().value();
        const fechaInteraccion = this.formInteraccion.fechaInteraccion().value();
        const [h, m] = this.formInteraccion.horaInteraccion().value().split(':').map(Number);
        fechaInteraccion.setHours(h, m, 0, 0);
        const detalle = this.formInteraccion.detalle().value().trim();

        if (this.interaccion()) {
            this.interaccionDao
                .actualizar(idNegocio, Number(idCliente), {
                    id: this.interaccion()!.id,
                    idClienteRelacionado: idClienteRelacionado,
                    idContactoRelacionado: idContactoRelacionado,
                    idTipoInteraccion: idTipoInteraccion,
                    fechaInteraccion: fechaInteraccion.toISOString(),
                    detalle: detalle,
                } as EntInteraccionActualizar)
                .subscribe({
                    next: (res) => {
                        this.notificarCambio.emit(res);
                        this.cerrar.emit();
                    },
                    error: (err) => {
                        console.error('Error al actualizar el evento', err);
                        this.error.set(getErrorMessage(err) ?? 'Error al actualizar el evento');
                    },
                })
                .add(() => {
                    this.confirmando.set(false);
                });
        } else {
            this.interaccionDao
                .crear(idNegocio, Number(idCliente), {
                    idClienteRelacionado: idClienteRelacionado,
                    idContactoRelacionado: idContactoRelacionado,
                    idTipoInteraccion: idTipoInteraccion,
                    fechaInteraccion: fechaInteraccion.toISOString(),
                    detalle: detalle,
                } as EntInteraccionCrear)
                .subscribe({
                    next: (res) => {
                        this.notificarCambio.emit(res);
                        this.cerrar.emit();
                    },
                    error: (err) => {
                        console.error('Error al ingresar un nuevo evento', err);
                        this.error.set(getErrorMessage(err) ?? 'Error al ingresar un nuevo evento');
                    },
                })
                .add(() => {
                    this.confirmando.set(false);
                });
        }
    }

    extraerHora(fecha: Date | null = null): string {
        fecha ??= new Date();
        const hh = String(fecha.getHours()).padStart(2, '0');
        const mm = String(fecha.getMinutes()).padStart(2, '0');
        return `${hh}:${mm}`;
    }

    deshabilitarBoton = computed(() => {
        return this.confirmando();
    });

    ejecutarCerrado() {
        if (this.deshabilitarBoton()) {
            return;
        }

        const conCambios = false;
        if (conCambios) {
            this.notificarCambio.emit(null);
        }
        this.cerrar.emit();
    }

    @ViewChild('overlay', { static: true })
    overlay!: ElementRef<HTMLDivElement>;

    private pointerStartedInOverlay = false;

    @HostListener('document:pointerdown', ['$event'])
    onPointerDown(event: PointerEvent) {
        this.pointerStartedInOverlay = event.target === this.overlay.nativeElement;
    }

    @HostListener('document:pointercancel')
    onPointerCancel() {
        this.pointerStartedInOverlay = false;
    }

    @HostListener('document:click', ['$event'])
    onClick(event: PointerEvent) {
        if (this.pointerStartedInOverlay && event.target === this.overlay.nativeElement) {
            this.ejecutarCerrado();
        }

        this.pointerStartedInOverlay = false;
    }
}
