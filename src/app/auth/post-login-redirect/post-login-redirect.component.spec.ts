import { ComponentFixture, TestBed } from '@angular/core/testing';

import { PostLoginRedirectComponent } from './post-login-redirect.component';

describe('PostLoginRedirectComponent', () => {
  let component: PostLoginRedirectComponent;
  let fixture: ComponentFixture<PostLoginRedirectComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [PostLoginRedirectComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(PostLoginRedirectComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
