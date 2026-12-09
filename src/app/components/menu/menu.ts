import { NegocioDao } from '@/app/daos/negocio-dao';
import { SalNegocio } from '@/app/entities/others/sal-negocio';
import { setCookie } from '@/app/helpers/cookie-helper';
import { MenuHelper } from '@/app/helpers/menu-helper';
import { AuthStore } from '@/app/services/auth-store';
import { NegocioStore } from '@/app/services/negocio-store';
import { CdkMenuTrigger } from '@angular/cdk/menu';
import { NgClass } from '@angular/common';
import {
    Component,
    computed,
    effect,
    EventEmitter,
    inject,
    Input,
    OnDestroy,
    OnInit,
    Output,
    signal,
    untracked,
    ViewChild,
    ChangeDetectionStrategy,
} from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { NavigationEnd, Router, RouterLink, RouterModule } from '@angular/router';
import { NgIcon, provideIcons } from '@ng-icons/core';
import {
    lucideBlocks,
    lucideBot,
    lucideCalendarCog,
    lucideCalendarRange,
    lucideChartNoAxesCombined,
    lucideChevronRight,
    lucideChevronsUpDown,
    lucideCircleQuestionMark,
    lucideClipboardPaste,
    lucideContactRound,
    lucideCreditCard,
    lucideGem,
    lucideGoal,
    lucideHouse,
    lucideLayers,
    lucideMail,
    lucideMessageCircleMore,
    lucidePiggyBank,
    lucideRoute,
    lucideSend,
    lucideSettings,
    lucideStar,
    lucideStore,
    lucideUser,
    lucideUserRoundPen,
    lucideUsersRound,
    lucideWallet,
    lucideWaypoints,
    lucideX,
} from '@ng-icons/lucide';
import { HlmButtonImports } from '@spartan-ng/helm/button';
import { HlmCollapsibleImports } from '@spartan-ng/helm/collapsible';
import { HlmDropdownMenuImports } from '@spartan-ng/helm/dropdown-menu';
import { HlmIcon } from '@spartan-ng/helm/icon';
import { HlmScrollAreaImports } from '@spartan-ng/helm/scroll-area';
import { HlmSeparatorImports } from '@spartan-ng/helm/separator';
import { HlmSkeletonImports } from '@spartan-ng/helm/skeleton';
import { HlmSpinnerImports } from '@spartan-ng/helm/spinner';
import { HlmTooltipImports } from '@spartan-ng/helm/tooltip';
import { filter, map } from 'rxjs';

@Component({
    selector: 'app-menu',
    imports: [
        NgIcon,
        HlmIcon,
        RouterLink,
        HlmDropdownMenuImports,
        HlmCollapsibleImports,
        HlmSpinnerImports,
        HlmSeparatorImports,
        HlmButtonImports,
        RouterModule,
        HlmSkeletonImports,
        HlmScrollAreaImports,
        HlmTooltipImports,
        NgClass,
    ],
    templateUrl: './menu.html',
    styleUrl: './menu.scss',
    changeDetection: ChangeDetectionStrategy.Eager,
    providers: [
        provideIcons({
            lucideX,
            lucideHouse,
            lucideSettings,
            lucideChevronRight,
            lucideSend,
            lucideStore,
            lucideChevronsUpDown,
            lucideCalendarCog,
            lucideClipboardPaste,
            lucideCalendarRange,
            lucideBlocks,
            lucideUser,
            lucideMessageCircleMore,
            lucideCreditCard,
            lucideGem,
            lucideContactRound,
            lucideCircleQuestionMark,
            lucideStar,
            lucideMail,
            lucideLayers,
            lucideRoute,
            lucideGoal,
            lucideWaypoints,
            lucideUserRoundPen,
            lucideWallet,
            lucideChartNoAxesCombined,
            lucidePiggyBank,
            lucideUsersRound,
            lucideBot,
        }),
    ],
})
export class Menu implements OnInit, OnDestroy {
    @Output() postClickItem = new EventEmitter<void>();

    @Input() withClose = false;
    @Input() estatico = false;
    @Output() postCerrarMenu = new EventEmitter<void>();

    private readonly router = inject(Router);

    authStore = inject(AuthStore);
    negocioStore = inject(NegocioStore);
    negocioDao = inject(NegocioDao);

    menuHelper = inject(MenuHelper);

    accesoAdmin = computed<boolean>(() => {
        const groups = this.authStore.groups();
        if (groups.has('Admin')) {
            return true;
        }
        return false;
    });

    opcionesMenu = computed<OpcionMenu[]>(() => {
        const opciones: OpcionMenu[] = [];

        if (this.negocioStore.negocioSeleccionado()) {
            opciones.push({
                id: 'group-negocio-seleccionado',
                tipo: 'group',
                titulo: this.negocioStore.negocioSeleccionado()?.nombre!,
                items: [
                    {
                        id: 'group-negocio-seleccionado-item-inicio',
                        tipo: 'item',
                        icon: 'lucideBlocks',
                        titulo: 'Inicio',
                        url: '/inicio',
                    },
                    {
                        id: 'group-negocio-seleccionado-item-mi-calendario',
                        tipo: 'item',
                        icon: 'lucideCalendarRange',
                        titulo: 'Mi Calendario',
                        url: '/mi-calendario',
                    },
                    {
                        id: 'group-negocio-seleccionado-item-mis-obligaciones',
                        tipo: 'item',
                        icon: 'lucideCalendarCog',
                        titulo: 'Mis Obligaciones',
                        url: '/mis-obligaciones',
                    },
                    {
                        id: 'group-negocio-seleccionado-item-plantillas-inscritas',
                        tipo: 'item',
                        titulo: 'Plantillas Inscritas',
                        icon: 'lucideClipboardPaste',
                        url: '/plantillas-inscritas',
                    },
                    {
                        id: 'group-negocio-seleccionado-item-mi-equipo',
                        tipo: 'item',
                        icon: 'lucideContactRound',
                        titulo: 'Mi Equipo',
                        url: '/mi-equipo',
                    },
                    {
                        id: 'group-negocio-seleccionado-item-mis-clientes',
                        tipo: 'item',
                        icon: 'lucideUsersRound',
                        titulo: 'Mis Clientes',
                        url: '/mis-clientes',
                    },
                    {
                        id: 'group-negocio-seleccionado-item-mis-finanzas',
                        tipo: 'item',
                        icon: 'lucideWallet',
                        titulo: 'Mis Finanzas',
                        items: [
                            {
                                id: 'group-negocio-seleccionado-item-mis-finanzas-subitem-resumen-financiero',
                                tipo: 'item',
                                titulo: 'Resumen Financiero',
                                url: '/resumen-financiero',
                            },
                            {
                                id: 'group-negocio-seleccionado-item-mis-finanzas-subitem-cuentas-y-movimientos',
                                tipo: 'item',
                                titulo: 'Cuentas y Movimientos',
                                url: '/cuentas-y-movimientos',
                            },
                        ],
                    },
                    {
                        id: 'group-negocio-seleccionado-item-estrategia',
                        tipo: 'item',
                        icon: 'lucideWaypoints',
                        titulo: 'Estrategia',
                        items: [
                            {
                                id: 'group-negocio-seleccionado-item-estrategia-subitem-mision-vision-valores',
                                tipo: 'item',
                                titulo: 'Misión, Visión y Valores',
                                url: '/mision-vision-valores',
                            },
                            {
                                id: 'group-negocio-seleccionado-item-estrategia-subitem-modelo-de-negocio',
                                tipo: 'item',
                                titulo: 'Modelo de Negocio',
                                url: '/modelo-de-negocio',
                            },
                        ],
                    },
                ],
            });
        }

        opciones.push({
            id: 'group-general',
            tipo: 'group',
            titulo: 'General',
            items: [
                {
                    id: 'group-general-item-mis-negocios',
                    tipo: 'item',
                    titulo: 'Mis Negocios',
                    icon: 'lucideStore',
                    url: '/mis-negocios',
                },
                {
                    id: 'group-general-item-mi-plan',
                    tipo: 'item',
                    titulo: 'Mi Plan',
                    icon: 'lucideGem',
                    url: '/mi-plan',
                },
                {
                    id: 'group-general-item-mi-perfil',
                    tipo: 'item',
                    titulo: 'Mi Perfil',
                    icon: 'lucideUserRoundPen',
                    url: '/mi-perfil',
                },
                {
                    id: 'group-general-item-ayuda',
                    tipo: 'item',
                    titulo: 'Ayuda',
                    icon: 'lucideCircleQuestionMark',
                    url: '/ayuda',
                },
            ],
        });

        if (this.accesoAdmin()) {
            opciones.push({
                id: 'group-administracion',
                tipo: 'group',
                titulo: 'Administración',
                items: [
                    {
                        id: 'group-administracion-item-servicio-cliente',
                        tipo: 'item',
                        titulo: 'Atención Cliente',
                        icon: 'lucideUser',
                        items: [
                            {
                                id: 'group-administracion-item-servicio-cliente-subitem-chats-whatsapp',
                                tipo: 'subitem',
                                titulo: 'Whatsapp',
                                icon: 'lucideMessageCircleMore',
                                url: '/administracion/servicio-cliente/chats-whatsapp',
                            },
                            {
                                id: 'group-administracion-item-servicio-cliente-subitem-evaluaciones',
                                tipo: 'subitem',
                                titulo: 'Evaluaciones',
                                icon: 'lucideStar',
                                url: '/administracion/servicio-cliente/evaluaciones',
                            },
                            {
                                id: 'group-administracion-item-servicio-cliente-subitem-mensajes',
                                tipo: 'subitem',
                                titulo: 'Mensajes',
                                icon: 'lucideMail',
                                url: '/administracion/servicio-cliente/mensajes',
                            },
                        ],
                    },
                    {
                        id: 'group-administracion-item-gestion-negocios',
                        tipo: 'item',
                        titulo: 'Gestión de Negocios',
                        icon: 'lucideStore',
                        items: [
                            {
                                id: 'group-administracion-item-gestion-negocios-subitem-tipo-rubro',
                                tipo: 'subitem',
                                titulo: 'Tipos de Rubros',
                                url: '/administracion/mantenedores/tipo-rubro',
                            },
                            {
                                id: 'group-administracion-item-gestion-negocios-subitem-tipo-actividad',
                                tipo: 'subitem',
                                titulo: 'Tipos de Actividades',
                                url: '/administracion/mantenedores/tipo-actividad',
                            },
                        ],
                    },
                    {
                        id: 'group-administracion-item-gestion-obligaciones',
                        tipo: 'item',
                        titulo: 'Gestión Obligaciones',
                        icon: 'lucideCalendarCog',
                        items: [
                            {
                                id: 'group-administracion-item-gestion-obligaciones-subitem-plantillas',
                                tipo: 'subitem',
                                titulo: 'Plantillas',
                                url: '/administracion/mantenedores/template',
                            },
                            {
                                id: 'group-administracion-item-gestion-obligaciones-subitem-categoria-norma',
                                tipo: 'subitem',
                                titulo: 'Tipos de Categorías',
                                url: '/administracion/mantenedores/categoria-norma',
                            },
                            {
                                id: 'group-administracion-item-gestion-obligaciones-subitem-tipo-fiscalizador',
                                tipo: 'subitem',
                                titulo: 'Tipos de Fiscalizadores',
                                url: '/administracion/mantenedores/tipo-fiscalizador',
                            },
                            {
                                id: 'group-administracion-item-gestion-obligaciones-subitem-tipo-periodicidad',
                                tipo: 'subitem',
                                titulo: 'Tipos de Periodicidades',
                                url: '/administracion/mantenedores/tipo-periodicidad',
                            },
                            {
                                id: 'group-administracion-item-gestion-obligaciones-subitem-tipo-unidad-tiempo',
                                tipo: 'subitem',
                                titulo: 'Tipos de Unid. Tiempo',
                                url: '/administracion/mantenedores/tipo-unidad-tiempo',
                            },
                        ],
                    },
                    {
                        id: 'group-administracion-item-gestion-equipos',
                        tipo: 'item',
                        titulo: 'Gestión de Equipos',
                        icon: 'lucideContactRound',
                        items: [
                            {
                                id: 'group-administracion-item-gestion-equipos-subitem-tipo-destinatario',
                                tipo: 'subitem',
                                titulo: 'Tipos de Destinatarios',
                                url: '/administracion/mantenedores/tipo-receptor-notificacion',
                            },
                        ],
                    },
                    {
                        id: 'group-administracion-item-gestion-clientes',
                        tipo: 'item',
                        titulo: 'Gestión de Clientes',
                        icon: 'lucideUsersRound',
                        items: [
                            {
                                id: 'group-administracion-item-gestion-clientes-subitem-tipo-contacto',
                                tipo: 'subitem',
                                titulo: 'Tipos de Contactos',
                                url: '/administracion/mantenedores/tipo-contacto',
                            },
                            {
                                id: 'group-administracion-item-gestion-clientes-subitem-tipo-interaccion',
                                tipo: 'subitem',
                                titulo: 'Tipos de Interacciones',
                                url: '/administracion/mantenedores/tipo-interaccion',
                            },
                        ],
                    },
                    {
                        id: 'group-administracion-item-gestion-financiera',
                        tipo: 'item',
                        titulo: 'Gestión Financiera',
                        icon: 'lucideWallet',
                        items: [
                            {
                                id: 'group-administracion-item-gestion-financiera-subitem-tipo-cuenta-financiera',
                                tipo: 'subitem',
                                titulo: 'Tipos de Cuentas Finan.',
                                url: '/administracion/mantenedores/tipo-cuenta-financiera',
                            },
                        ],
                    },
                    {
                        id: 'group-administracion-item-gestion-planes',
                        tipo: 'item',
                        titulo: 'Gestión de Planes',
                        icon: 'lucideGem',
                        items: [
                            {
                                id: 'group-administracion-item-gestion-planes-subitem-plan',
                                tipo: 'subitem',
                                titulo: 'Tipos de Planes',
                                url: '/administracion/mantenedores/plan',
                            },
                        ],
                    },
                    {
                        id: 'group-administracion-item-ayuda',
                        tipo: 'item',
                        titulo: 'Ayuda',
                        icon: 'lucideCircleQuestionMark',
                        items: [
                            {
                                id: 'group-administracion-item-ayuda-subitem-pregunta-frecuente',
                                tipo: 'subitem',
                                titulo: 'Preguntas Frecuentes',
                                url: '/administracion/mantenedores/preguntas-frecuentes',
                            },
                            {
                                id: 'group-administracion-item-ayuda-subitem-video-tutorial',
                                tipo: 'subitem',
                                titulo: 'Videos Tutoriales',
                                url: '/administracion/mantenedores/videos-tutoriales',
                            },
                        ],
                    },
                    {
                        id: 'group-administracion-item-procesos-automaticos',
                        tipo: 'item',
                        titulo: 'Procesos Automáticos',
                        icon: 'lucideBot',
                        items: [
                            {
                                id: 'group-administracion-item-procesos-automaticos-subitem-tipo-proceso-automatico',
                                tipo: 'subitem',
                                titulo: 'Tipos de  Proc. Autom.',
                                url: '/administracion/mantenedores/tipo-proceso-automatico',
                            },
                            {
                                id: 'group-administracion-item-procesos-automaticos-subitem-proceso-automatico',
                                tipo: 'subitem',
                                titulo: 'Consulta Proc. Autom.',
                                url: '/administracion/mantenedores/proceso-automatico',
                            },
                        ],
                    },
                ],
            });
        }

        return opciones;
    });

    url = toSignal(
        this.router.events.pipe(
            filter((e) => e instanceof NavigationEnd),
            map(() => this.router.url),
        ),
        { initialValue: this.router.url },
    );

    groupsAbiertos = signal<Set<string>>(new Set());

    constructor() {
        effect(() => {
            const url = this.url();
            const opciones = this.opcionesMenu();

            untracked(() => {
                for (const item of opciones) {
                    if (item.tipo === 'item' && this.tieneUrlHijoActivo(item, url)) {
                        this.abrirItem(item.id);
                    } else if (item.tipo === 'group' && item.items) {
                        for (const item2 of item.items) {
                            if (this.tieneUrlHijoActivo(item2, url)) {
                                this.abrirItem(item2.id);
                            }
                        }
                    }
                }
            });
        });
    }

    ngOnInit() {
        this.menuHelper.ejecutar();
        this.menuHelper.registrarAbrirItem((id: string) => {
            this.abrirItem(id);
        });
    }

    ngOnDestroy(): void {
        this.menuHelper.registrarAbrirItem(undefined);
    }

    tieneUrlHijoActivo(opcion: OpcionMenu, url: string) {
        if (opcion.tipo === 'item' && opcion.items?.some((subitem) => subitem.url === url)) {
            return true;
        }
        return false;
    }

    abrirItem(groupId: string) {
        this.groupsAbiertos.update((current) => {
            if (current.has(groupId)) {
                return current;
            }

            const next = new Set(current);
            next.add(groupId);
            return next;
        });
    }

    itemCollapsibleChange(groupId: string, isOpen: boolean) {
        this.groupsAbiertos.update((current) => {
            const next = new Set(current);
            if (isOpen) {
                next.add(groupId);
            } else {
                next.delete(groupId);
            }
            return next;
        });
    }

    estaAbierto(groupId: string) {
        return this.groupsAbiertos().has(groupId);
    }

    @ViewChild('dropdownTrigger', { read: CdkMenuTrigger }) dropdownTrigger?: CdkMenuTrigger;
    cambiarNegocio(negocio: SalNegocio) {
        this.negocioStore.negocioSeleccionado.set(negocio);
        setCookie('NegocioSeleccionado', `${negocio.id}`);
        this.dropdownTrigger?.close();
    }

    cargandoNegocios = this.menuHelper.cargandoNegocios;

    restringirSeleccionNegocios = computed(() => {
        const tienePlanEmpresa = this.negocioStore.informacionUsuario()?.tienePlanEmpresa ?? false;
        const negocios = this.negocioStore.negociosUsuario();
        if (negocios.length > 0 && !tienePlanEmpresa) {
            return true;
        }
        return false;
    });

    cargandoInformacionUsuario = this.menuHelper.cargandoInformacionUsuario;

    click() {
        this.postClickItem.emit();
    }

    cerrar() {
        this.postCerrarMenu.emit();
    }
}

export interface OpcionMenu {
    id: string;
    tipo: string;
    titulo: string;
    icon?: string;
    url?: string;
    items?: OpcionMenu[];
}
