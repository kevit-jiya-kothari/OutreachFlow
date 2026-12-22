import { ComponentFixture, TestBed } from '@angular/core/testing';
import { OutreachLayout } from './outreach-layout';

describe('OutreachLayout', () => {
  let component: OutreachLayout;
  let fixture: ComponentFixture<OutreachLayout>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [OutreachLayout],
    }).compileComponents();

    fixture = TestBed.createComponent(OutreachLayout);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
