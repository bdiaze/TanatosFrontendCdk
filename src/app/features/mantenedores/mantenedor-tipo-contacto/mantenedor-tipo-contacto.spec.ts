import { ComponentFixture, TestBed } from '@angular/core/testing';
import { MantenedorTipoContacto } from './mantenedor-tipo-contacto';

describe('MantenedorTipoContacto', () => {
  let component: MantenedorTipoContacto;
  let fixture: ComponentFixture<MantenedorTipoContacto>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [MantenedorTipoContacto]
    })
      .compileComponents();

    fixture = TestBed.createComponent(MantenedorTipoContacto);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
