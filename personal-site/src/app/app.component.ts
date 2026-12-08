import { Component, HostListener, ViewChild, OnInit } from '@angular/core';
import { BreakpointObserver, Breakpoints } from '@angular/cdk/layout';
import { MatSidenav } from '@angular/material/sidenav';
import { SupabaseService } from './services/supabase.service';
import { AnalyticsService } from './services/analytics.service';
import { Observable } from 'rxjs';
import { MatchService } from './services/match.service';
import { ThemeService } from './services/theme.service';

import { environment } from '../environments/environment';
import { getMessaging, getToken } from "@firebase/messaging";
import { SpotifyNowPlayingComponent } from './components/spotify-now-playing/spotify-now-playing.component';
import { NotificationsService } from './services/notifications.service';

@Component({
  selector: 'app-root',
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.css'],
})
export class AppComponent implements OnInit {
  @ViewChild('sidenav') sidenav!: MatSidenav;
  isMatchLive$!: Observable<boolean>;
  isCollapsed = false;
  isMobile = false;
  isLoginVisible = false;
  isAdmin = false;
  displayCount: number = 0;
  private vapidKey = environment.vapidkey;

  @HostListener('window:keydown.l', ['$event'])
  toggleLogin() {
    this.isLoginVisible = !this.isLoginVisible;
  }

  constructor(
    private breakpointObserver: BreakpointObserver, 
    public supabaseService: SupabaseService,
    private analytics: AnalyticsService,
    private matchService: MatchService,
    public themeService: ThemeService,
    public notificationsService: NotificationsService
  ) {
    this.breakpointObserver.observe([Breakpoints.Handset]).subscribe(result => {
      this.isMobile = result.matches;
    });
  }

  onGalleryClick() {
    this.notificationsService.markAsViewed('gallery');
    this.handleMenuClick();
  }

  onBlogClick() {
    this.notificationsService.markAsViewed('blog');
    this.handleMenuClick();
  }

  ngOnInit() {
    // 1. Existing football match polling
    fetch('https://api.football-data.org/v4/teams/66/matches', {
      method: 'GET',
      headers: {
        'X-Auth-Token': '8394f3df5e134f61b515c6bc433cd254'
      }
    })
      .then(response => response.json())
      .then(data => console.log(data))
      .catch(error => console.error('Error:', error));

    // 2. Auth state listener
    this.supabaseService.authStatus$.subscribe(status => {
      this.isAdmin = status;
    });

    this.isMatchLive$ = this.matchService.isMatchLive$;
    
    // 3. Existing total visit counter logic
    this.supabaseService.incrementVisitCount();
    this.supabaseService.getVisitCount().then(count => {
      this.displayCount = count;
    });

    // 4. Silent visitor location tracking (City/Place)
    this.recordVisitorLocation();
  }

  private async recordVisitorLocation(): Promise<void> {
    // Avoid re-logging on page refreshes or internal tab switching within the same session
    if (sessionStorage.getItem('visit_place_logged')) {
      return;
    }

    try {
      const geo = await this.analytics.getVisitorPlace();

      // Write directly to your Supabase visitor logs table
      const { error } = await this.supabaseService.supabase
        .from('visitor_logs')
        .insert([
          {
            place: geo.place,
            city: geo.city,
            country: geo.country,
            path: window.location.pathname,
            user_agent: navigator.userAgent,
            created_at: new Date().toISOString()
          }
        ]);

      if (!error) {
        sessionStorage.setItem('visit_place_logged', 'true');
      } else {
        console.warn('Could not record visitor location:', error.message);
      }
    } catch (err) {
      console.warn('Silent analytics lookup failed:', err);
    }
  }

  handleMenuClick() {
    if (this.isMobile) {
      this.sidenav.close();
    }
  }

  toggleTestMode() {
    this.matchService.toggleMatchMode();
  }  

  async requestPermission(user: any) {
    if (!user || user.email !== 'your-admin-email@example.com') return;

    const messaging = getMessaging();
    try {
      const currentToken = await getToken(messaging, { vapidKey: this.vapidKey });
      
      if (currentToken) {
        console.log('FCM Token generated:', currentToken);

        const { error } = await this.supabaseService.supabase
          .from('user_tokens')
          .upsert({ 
            user_id: user.id, 
            token: currentToken,
            updated_at: new Date().toISOString()
          });

        if (error) throw error;
        console.log('Admin device successfully registered in Supabase!');
      }
    } catch (err) {
      console.error('Notification permission denied or error occurred:', err);
    }
  }
}