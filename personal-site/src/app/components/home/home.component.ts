import { Component, OnInit, signal, computed } from '@angular/core';
import { Router } from '@angular/router';
import { BehaviorSubject } from 'rxjs';
import { MatDialog } from '@angular/material/dialog';
import { ScrollStrategyOptions } from '@angular/cdk/overlay';

import { SupabaseService } from '../../services/supabase.service';
import { MatchService } from '../../services/match.service';
import { FixtureDialogComponent } from '../fixture-dialog/fixture-dialog.component';
import { environment } from '../../../environments/environment';

@Component({
  selector: 'app-home',
  templateUrl: './home.component.html',
  styleUrls: ['./home.component.css']
})
export class HomeComponent implements OnInit {
  // UI Signals
  selectedPhoto = signal<any | null>(null);
  supportCount = signal<number>(0);

  // Data & State Properties
  photos: any[] = [];
  mufcMatch: any = null;
  visitorCount: number = 0;
  loading: boolean = true;
  isLive: boolean = false;
  isMatchLive = new BehaviorSubject<boolean>(false);

  private apiKey = environment.scorekey;

  // Computed Support Rank
  supportRank = computed(() => {
    const count = this.supportCount();
    if (count === 0) return 'Tap to Cheer!';
    if (count < 10) return 'Fan';
    if (count < 20) return 'Ultra';
    return 'Legendary Support 🔴';
  });

  constructor(
    public supabaseService: SupabaseService,
    private router: Router,
    private matchService: MatchService,
    private dialog: MatDialog,
    private sso: ScrollStrategyOptions
  ) {}

  async ngOnInit() {
    await this.fetchMufcScore();
    try {
      // 1. Increment visitor count
      await this.supabaseService.incrementVisitCount();

      // 2. Load 3 most recent photos for preview
      const images = await this.supabaseService.getImages();
      const videoExtensions = ['.mp4', '.mov', '.webm', '.avi'];
      const photoList = (images || []).filter(
        (item: any) => !videoExtensions.some((ext) => item.image_url?.toLowerCase().endsWith(ext))
      );

      this.photos = photoList.slice(0, 3);

      // 3. Admin visit count stream
      this.supabaseService.authStatus$.subscribe(async (isLoggedIn) => {
        if (isLoggedIn) {
          this.visitorCount = await this.supabaseService.getVisitCount();
        }
      });
    } catch (error) {
      console.error('Error loading home page data:', error);
    } finally {
      this.loading = false;
    }
  }

  incrementSupport() {
    this.supportCount.update((c) => c + 1);
  }

  getGreeting(): string {
    const hour = new Date().getHours();
    if (hour < 12) return 'Good Morning';
    if (hour < 18) return 'Good Afternoon';
    return 'Good Evening';
  }

  async fetchMufcScore() {
    try {
      const targetUrl = '/api/teams/66/matches?status=FINISHED&limit=1';
      const response = await fetch(targetUrl, {
        method: 'GET',
        headers: {
          'X-Auth-Token': this.apiKey
        }
      });

      if (!response.ok) throw new Error('Network response was not ok');

      const data = await response.json();

      if (data.matches && data.matches.length > 0) {
        this.mufcMatch = data.matches[0];
        const liveStatuses = ['IN_PLAY', 'PAUSED', 'LIVE', 'TIMED'];
        this.isLive = liveStatuses.includes(this.mufcMatch.status);
        this.isMatchLive.next(this.isLive);
        this.matchService.setMatchStatus(this.isLive);
      }
    } catch (error) {
      console.error('Fetch MUFC score failed:', error);
      this.mufcMatch = null;
    }
  }

  openLightbox(photo: any) {
    this.selectedPhoto.set(photo);
  }

  closeLightbox() {
    this.selectedPhoto.set(null);
  }

  openFixtures() {
    this.dialog.open(FixtureDialogComponent, {
      width: '500px',
      panelClass: 'custom-dialog-container',
      data: {},
      autoFocus: false,
      scrollStrategy: this.sso.noop()
    });
  }
}