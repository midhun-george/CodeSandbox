import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class MatchService {
  // BehaviorSubject holds the current value (false by default)
  private isMatchLiveSource = new BehaviorSubject<boolean>(false);
  
  // This is the observable the components will listen to
  isMatchLive$ = this.isMatchLiveSource.asObservable();

  constructor() { }

  // Method to manually toggle the mode for testing
  toggleMatchMode() {
    this.isMatchLiveSource.next(!this.isMatchLiveSource.value);
  }

  // Method to set it specifically based on API data later
  setMatchStatus(status: boolean) {
    debugger;
    this.isMatchLiveSource.next(status);
  }
}