import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, catchError, of } from 'rxjs';

export interface VisitorLocation {
  city: string;
  country: string;
  countryCode: string;
  subdivision: string;
  timezone: string;
  latitude: number;
  longitude: number;
}

@Injectable({
  providedIn: 'root'
})
export class LocationService {
  private http = inject(HttpClient);

  getVisitorLocation(): Observable<VisitorLocation> {
    return this.http.get<VisitorLocation>('/api/location').pipe(
      catchError((err) => {
        console.error('Failed to load location from Netlify edge:', err);
        return of({
          city: 'Unknown',
          country: 'Unknown',
          countryCode: 'XX',
          subdivision: '',
          timezone: 'UTC',
          latitude: 0,
          longitude: 0
        });
      })
    );
  }
}