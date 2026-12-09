import { TestBed } from '@angular/core/testing';
import { InteraccionDao } from './interaccion-dao';

describe('InteraccionDao', () => {
  let service: InteraccionDao;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(InteraccionDao);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
