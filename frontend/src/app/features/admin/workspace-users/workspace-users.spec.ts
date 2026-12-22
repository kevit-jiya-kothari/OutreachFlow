import { ComponentFixture, TestBed } from '@angular/core/testing';
import { WorkspaceUsers } from './workspace-users';

describe('WorkspaceUsers', () => {
  let component: WorkspaceUsers;
  let fixture: ComponentFixture<WorkspaceUsers>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [WorkspaceUsers],
    }).compileComponents();

    fixture = TestBed.createComponent(WorkspaceUsers);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
