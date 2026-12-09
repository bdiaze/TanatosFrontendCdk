import { TestBed } from '@angular/core/testing';
import { TipoContactoDao } from './tipo-contacto-dao';

describe('TipoContactoDao', () => {
  let service: TipoContactoDao;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(TipoContactoDao);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
