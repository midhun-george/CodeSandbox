import { Component, OnInit, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { CommonModule } from '@angular/common';
import { HttpHeaders } from '@angular/common/http';


export interface SpotifyTrack {
  isPlaying: boolean;
  title?: string;
  artist?: string;
  album?: string;
  albumImageUrl?: string;
  songUrl?: string;
}

@Component({
  selector: 'app-spotify-now-playing',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './spotify-now-playing.component.html',
  styleUrls: ['./spotify-now-playing.component.css']
})
export class SpotifyNowPlayingComponent implements OnInit {
  track = signal<SpotifyTrack | null>(null);
  isLoading = signal<boolean>(true);
private supabaseAnonKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImZjY25pYnhtY21xamVrcnFnbmRsIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjgzNzYxMzYsImV4cCI6MjA4Mzk1MjEzNn0.tL-eKNyN6R1Vyk8cYTZqQSFGHAS8nW1yH5F09HythfA';

  private functionUrl = 'https://fccnibxmcmqjekrqgndl.supabase.co/functions/v1/get-spotify-now-playing';
private supabasePublishableKey = 'sb_publishable_ZlZKBrUkflk89ycfWMgKdA_XaSUNcUe';
  constructor(private http: HttpClient) {}

  ngOnInit() {
    this.fetchNowPlaying();
    // Poll Spotify every 30 seconds to catch track changes live
    setInterval(() => this.fetchNowPlaying(), 30000);
  }

fetchNowPlaying() {
  const headers = new HttpHeaders({
    'apikey': this.supabaseAnonKey,
    'Authorization': `Bearer ${this.supabaseAnonKey}`
  });

  this.http.get<SpotifyTrack>(this.functionUrl, { headers }).subscribe({
    next: (data:any) => {
      this.track.set(data);
      this.isLoading.set(false);
    },
    error: (err:any) => {
      console.error('Error fetching Spotify data:', err);
      this.track.set({ isPlaying: false });
      this.isLoading.set(false);
    }
  });
}
}