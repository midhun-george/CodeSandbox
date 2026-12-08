import { Component, HostListener, ViewChild } from '@angular/core';
import { BreakpointObserver, Breakpoints } from '@angular/cdk/layout';
import { MatSidenav } from '@angular/material/sidenav';
import { SupabaseService } from './services/supabase.service';
import { AnalyticsService } from './services/analytics.service';
import { Observable } from 'rxjs';
import { MatchService } from './services/match.service';
import {ThemeService } from './services/theme.service'

import { environment } from '../environments/environment';
import { getMessaging, getToken } from "@firebase/messaging";
import { SpotifyNowPlayingComponent } from './components/spotify-now-playing/spotify-now-playing.component';
import { NotificationsService } from './services/notifications.service';

@Component({
  selector: 'app-root',
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.css'],
  

})
export class AppComponent {
  @ViewChild('sidenav') sidenav!: MatSidenav;
  isMatchLive$!: Observable<boolean>;
  isCollapsed = false;
  isMobile = false;
isLoginVisible = false; // Add this line
  isAdmin = false;        // Add this if you use it here too
  displayCount: number = 0;
  private vapidKey = environment.vapidkey;
  // Also move the HostListener here if you want it to work site-wide
  @HostListener('window:keydown.l', ['$event'])
  toggleLogin() {
    this.isLoginVisible = !this.isLoginVisible;
  }
  constructor(private breakpointObserver: BreakpointObserver, 
    public supabaseService: SupabaseService,
    private analytics: AnalyticsService,
    private matchService:MatchService,
    public themeService:ThemeService,
    public notificationsService: NotificationsService
    
  ) {
    // Watch the screen size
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

  // handleMenuClick() {
  //   // Your existing drawer/menu closing logic
  //   if (this.isMobile) {
  //     // e.g., this.sidenav.close();
  //   }
  // }
  ngOnInit() {
    // Subscribe to the service's status

    fetch('https://api.football-data.org/v4/teams/66/matches', {
  method: 'GET',
  headers: {
    'X-Auth-Token': '8394f3df5e134f61b515c6bc433cd254'
  }
})
  .then(response => response.json())
  .then(data => console.log(data))
  .catch(error => console.error('Error:', error));


    this.supabaseService.authStatus$.subscribe(status => {
      this.isAdmin = status;
    });
    this.isMatchLive$ = this.matchService.isMatchLive$;
    
this.supabaseService.incrementVisitCount();
  
  // To display the count in your footer
  this.supabaseService.getVisitCount().then(count => {
    this.displayCount = count;
  });
  }
  // A clean function to handle clicks on menu items
  handleMenuClick() {
    if (this.isMobile) {
      this.sidenav.close();
    }
  }

toggleTestMode() {
  this.matchService.toggleMatchMode();
}  
async requestPermission(user: any) {
  // 1. Double check we have a user and they are you
  if (!user || user.email !== 'your-admin-email@example.com') return;

  const messaging = getMessaging();
  try {
    // 2. Browser asks: "Do you want to allow notifications?"
    const currentToken = await getToken(messaging, { vapidKey: this.vapidKey });
    
    if (currentToken) {
      console.log('FCM Token generated:', currentToken);

      // 3. Upsert into your new table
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
