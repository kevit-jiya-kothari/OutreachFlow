import { ComponentFixture, TestBed } from '@angular/core/testing';
import { SelectWorkspace } from './select-workspace';

describe('SelectWorkspace', () => {
  let component: SelectWorkspace;
  let fixture: ComponentFixture<SelectWorkspace>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [SelectWorkspace],
    }).compileComponents();

    fixture = TestBed.createComponent(SelectWorkspace);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
