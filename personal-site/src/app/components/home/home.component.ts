import { Component, OnInit, Renderer2, signal, computed } from '@angular/core';
import { SupabaseService } from '../../services/supabase.service';
import { Router } from '@angular/router'; // 1. Import Router
import { environment } from '../../../environments/environment';
import { BehaviorSubject } from 'rxjs';
import { MatchService } from '../../services/match.service';

import { MatDialog } from '@angular/material/dialog';
import { FixtureDialogComponent } from '../fixture-dialog/fixture-dialog.component';
import { ScrollStrategyOptions } from '@angular/cdk/overlay';
import { SpotifyNowPlayingComponent } from '../../components/spotify-now-playing/spotify-now-playing.component';


@Component({
  selector: 'app-home',
  templateUrl: './home.component.html',
  styleUrls: ['./home.component.css']
})
export class HomeComponent implements OnInit {
  selectedPhoto = signal<any | null>(null);
  supportCount = signal(0);
  recentImages: any[] = [];
  photos: any[] = [];
  isMatchLive = new BehaviorSubject<boolean>(false);
  visitorCount: number = 0;
  loading: boolean = true;
  isLive:boolean = false;
  apiKey = environment.scorekey;
  // LinkedSignal: Automatically updates when supportCount changes
  supportRank = computed(() => {
    const count = this.supportCount();
    if (count === 0) return 'Tap to Cheer!';
    if (count < 10) return 'Fan';
    if (count < 20) return 'Ultra';
    return 'Legendary Support 🔴';
  });

  incrementSupport() {
    this.supportCount.update(c => c + 1);
  }

mufcMatch:any;
  constructor(public supabaseService: SupabaseService,
     private router:Router, private matchService:MatchService,
     private dialog: MatDialog,
     private sso: ScrollStrategyOptions,
      private renderer: Renderer2) {}

  async ngOnInit() {
    await this.fetchMufcScore();
    try {
      // 1. Increment visitor count (backend logic we discussed)
      await this.supabaseService.incrementVisitCount();

      // 2. Load the 3 most recent images for the preview section
      const images = await this.supabaseService.getImages();
      const videoExtensions = ['.mp4', '.mov', '.webm', '.avi'];
      const photoList = images.filter(item => 
        !videoExtensions.some(ext => item.image_url.toLowerCase().endsWith(ext))
      );

      this.photos = photoList.slice(0, 3);
      
      // 3. If admin is logged in, fetch the total visitor stats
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

  // Smooth scroll for the "Learn More" button
  scrollToAbout() {
    this.router.navigate(['/about']);
  }

  getGreeting(): string {
  const hour = new Date().getHours();
  if (hour < 12) return 'Good Morning';
  if (hour < 18) return 'Good Afternoon';
  return 'Good Evening';
}



async fetchMufcScore() {
  try {
    // 1. Remove the Heroku proxy. Point to your local /api path.
    const targetUrl = "/api/teams/66/matches?status=FINISHED&limit=1";

    const response = await fetch(targetUrl, {
      method: 'GET',
      headers: { 
        'X-Auth-Token': this.apiKey,
        // No need for 'X-Requested-With' when using Netlify proxy
      }
    });
    
    if (!response.ok) throw new Error('Network response was not ok');

    const data = await response.json();
    
    if (data.matches && data.matches.length > 0) {
      this.mufcMatch = data.matches[0];
      
      // Update Live Status for your UI
      const liveStatuses = ['IN_PLAY', 'PAUSED', 'LIVE', 'TIMED']; 
      this.isLive = liveStatuses.includes(this.mufcMatch.status);
      this.isMatchLive.next(!this.isMatchLive.value);
      this.matchService.setMatchStatus(this.isLive);
      debugger;
    }
    
  } catch (error) {
    console.error("Fetch failed:", error);
    // Add a fallback so the UI doesn't look broken
    this.mufcMatch = null; 
  }
}

openLightbox(photo: any) {
    this.selectedPhoto.set(photo);
  }

  // 4. Add the close function for the lightbox overlay
  closeLightbox() {
    this.selectedPhoto.set(null);
  }

  openFixtures() {
  this.dialog.open(FixtureDialogComponent, {
    width: '500px',
    panelClass: 'custom-dialog-container', // To apply our dark theme
    data: {} ,
    autoFocus: false, 
    // This allows the modal to be scrollable even if the background is blocked
    scrollStrategy: this.sso.noop()
  });
}
}