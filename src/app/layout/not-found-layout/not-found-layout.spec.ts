import { ComponentFixture, TestBed } from '@angular/core/testing';
import { NotFoundLayout } from './not-found-layout';

describe('NotFoundLayout', () => {
  let component: NotFoundLayout;
  let fixture: ComponentFixture<NotFoundLayout>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [NotFoundLayout],
    }).compileComponents();

    fixture = TestBed.createComponent(NotFoundLayout);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
