import { TestBed } from '@angular/core/testing';
import { TareaDao } from './tarea-dao';

describe('TareaDao', () => {
  let service: TareaDao;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(TareaDao);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
