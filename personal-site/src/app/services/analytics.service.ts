import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, of } from 'rxjs';
import { catchError, map, tap } from 'rxjs/operators';

@Injectable({
  providedIn: 'root'
})
export class AnalyticsService {
  // Replace with your unique namespace and key
  private apiUrl = 'https://api.countapi.xyz/hit/midhun-portfolio-2026/visits';

  constructor(private http: HttpClient) { }

  getVisitCount(): Observable<number> {
    // Prevent counting local development refreshes
    if (window.location.hostname === 'localhost') {
      console.log('Localhost detected: Skipping hit increment.');
      // Just fetch the current value without incrementing, 
      // or return a mock value for testing
      return of(0); 
    }

    return this.http.get<{value: number}>(this.apiUrl).pipe(
      map(response => response.value),
      catchError(error => {
        console.error('Error fetching visitor count:', error);
        return of(0);
      })
    );
  }
}