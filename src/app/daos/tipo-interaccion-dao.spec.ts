import { TestBed } from '@angular/core/testing';
import { TipoInteraccionDao } from './tipo-interaccion-dao';

describe('TipoInteraccionDao', () => {
  let service: TipoInteraccionDao;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(TipoInteraccionDao);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
