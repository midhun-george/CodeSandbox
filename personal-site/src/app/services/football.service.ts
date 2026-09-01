import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class FootballService {
  // Replace YOUR_PROJECT_REF with your actual Supabase project ID/ref
  private functionUrl = 'https://fccnibxmcmqjekrqgndl.supabase.co/functions/v1/get-matches';

  constructor(private http: HttpClient) {}

  getMatches(): Observable<any> {
    return this.http.get(this.functionUrl);
  }
}