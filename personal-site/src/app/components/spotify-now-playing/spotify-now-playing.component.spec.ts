import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SpotifyNowPlayingComponent } from './spotify-now-playing.component';

describe('SpotifyNowPlayingComponent', () => {
  let component: SpotifyNowPlayingComponent;
  let fixture: ComponentFixture<SpotifyNowPlayingComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [SpotifyNowPlayingComponent]
    });
    fixture = TestBed.createComponent(SpotifyNowPlayingComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
