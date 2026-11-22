export interface Plan {
    id: number;
    nombre: string;
    precio: number;
    duracionMeses: number;
    suscripcionUnica: boolean;
    soloConfiguracionInicial: boolean;
    flowPlanId: string | null;
    vigencia: boolean;
}
