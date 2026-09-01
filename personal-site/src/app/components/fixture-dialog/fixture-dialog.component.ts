import { Component, OnInit, signal } from '@angular/core';
import { FootballService } from '../../services/football.service';

@Component({
  selector: 'app-fixture-dialog',
  templateUrl: './fixture-dialog.component.html',
  styleUrls: ['./fixture-dialog.component.css']
})
export class FixtureDialogComponent {
  fixturesNew = signal<any[]>([]);
  isLoading = signal<boolean>(true);

  constructor(private footballService: FootballService) {}
fixtures = [
  {
    "opponent": "Hull City",
    "competition": "Premier League",
    "date": "2026-08-22",
    "time": "12:30",
    "venue": "MKM Stadium",
    "isHome": false
  },
  {
    "opponent": "Ipswich Town",
    "competition": "Premier League",
    "date": "2026-08-30",
    "time": "16:30",
    "venue": "Old Trafford",
    "isHome": true
  },
  {
    "opponent": "Everton",
    "competition": "Premier League",
    "date": "2026-09-06",
    "time": "14:00",
    "venue": "Hill Dickinson Stadium",
    "isHome": false
  },
  {
    "opponent": "Manchester City",
    "competition": "Premier League",
    "date": "2026-09-13",
    "time": "16:30",
    "venue": "Old Trafford",
    "isHome": true
  },
  {
    "opponent": "Fulham",
    "competition": "Premier League",
    "date": "2026-09-20",
    "time": "16:30",
    "venue": "Craven Cottage",
    "isHome": false
  },
  {
    "opponent": "Tottenham Hotspur",
    "competition": "Premier League",
    "date": "2026-10-10",
    "time": "17:30",
    "venue": "Old Trafford",
    "isHome": true
  },
  {
    "opponent": "Leeds United",
    "competition": "Premier League",
    "date": "2026-10-18",
    "time": "14:00",
    "venue": "Elland Road",
    "isHome": false
  },
  {
    "opponent": "Bournemouth",
    "competition": "Premier League",
    "date": "2026-10-25",
    "time": "14:00",
    "venue": "Old Trafford",
    "isHome": true
  },
  {
    "opponent": "Chelsea",
    "competition": "Premier League",
    "date": "2026-10-31",
    "time": "12:30",
    "venue": "Stamford Bridge",
    "isHome": false
  },
  {
    "opponent": "Aston Villa",
    "competition": "Premier League",
    "date": "2026-11-07",
    "time": "15:00",
    "venue": "Old Trafford",
    "isHome": true
  },
  {
    "opponent": "Liverpool",
    "competition": "Premier League",
    "date": "2026-11-21",
    "time": "15:00",
    "venue": "Anfield",
    "isHome": false
  },
  {
    "opponent": "Brentford",
    "competition": "Premier League",
    "date": "2026-11-28",
    "time": "15:00",
    "venue": "Old Trafford",
    "isHome": true
  },
  {
    "opponent": "Newcastle United",
    "competition": "Premier League",
    "date": "2026-12-02",
    "time": "20:00",
    "venue": "St. James' Park",
    "isHome": false
  },
  {
    "opponent": "Coventry City",
    "competition": "Premier League",
    "date": "2026-12-05",
    "time": "15:00",
    "venue": "Old Trafford",
    "isHome": true
  },
  {
    "opponent": "Crystal Palace",
    "competition": "Premier League",
    "date": "2026-12-12",
    "time": "15:00",
    "venue": "Selhurst Park",
    "isHome": false
  },
  {
    "opponent": "Arsenal",
    "competition": "Premier League",
    "date": "2026-12-19",
    "time": "15:00",
    "venue": "Emirates Stadium",
    "isHome": false
  },
  {
    "opponent": "Nottingham Forest",
    "competition": "Premier League",
    "date": "2026-12-26",
    "time": "15:00",
    "venue": "Old Trafford",
    "isHome": true
  },
  {
    "opponent": "Sunderland",
    "competition": "Premier League",
    "date": "2026-12-30",
    "time": "20:00",
    "venue": "Old Trafford",
    "isHome": true
  },
  {
    "opponent": "Brighton & Hove Albion",
    "competition": "Premier League",
    "date": "2027-01-02",
    "time": "15:00",
    "venue": "Amex Stadium",
    "isHome": false
  },
  {
    "opponent": "Newcastle United",
    "competition": "Premier League",
    "date": "2027-01-06",
    "time": "20:00",
    "venue": "Old Trafford",
    "isHome": true
  },
  {
    "opponent": "Aston Villa",
    "competition": "Premier League",
    "date": "2027-01-16",
    "time": "15:00",
    "venue": "Villa Park",
    "isHome": false
  },
  {
    "opponent": "Liverpool",
    "competition": "Premier League",
    "date": "2027-01-23",
    "time": "15:00",
    "venue": "Old Trafford",
    "isHome": true
  },
  {
    "opponent": "Brentford",
    "competition": "Premier League",
    "date": "2027-01-30",
    "time": "15:00",
    "venue": "Gtech Community Stadium",
    "isHome": false
  },
  {
    "opponent": "Chelsea",
    "competition": "Premier League",
    "date": "2027-02-06",
    "time": "15:00",
    "venue": "Old Trafford",
    "isHome": true
  },
  {
    "opponent": "Brighton & Hove Albion",
    "competition": "Premier League",
    "date": "2027-02-10",
    "time": "20:00",
    "venue": "Old Trafford",
    "isHome": true
  },
  {
    "opponent": "Nottingham Forest",
    "competition": "Premier League",
    "date": "2027-02-20",
    "time": "15:00",
    "venue": "City Ground",
    "isHome": false
  },
  {
    "opponent": "Arsenal",
    "competition": "Premier League",
    "date": "2027-02-27",
    "time": "15:00",
    "venue": "Old Trafford",
    "isHome": true
  },
  {
    "opponent": "Sunderland",
    "competition": "Premier League",
    "date": "2027-03-03",
    "time": "20:00",
    "venue": "Stadium of Light",
    "isHome": false
  },
  {
    "opponent": "Everton",
    "competition": "Premier League",
    "date": "2027-03-13",
    "time": "15:00",
    "venue": "Old Trafford",
    "isHome": true
  },
  {
    "opponent": "Manchester City",
    "competition": "Premier League",
    "date": "2027-03-20",
    "time": "15:00",
    "venue": "Etihad Stadium",
    "isHome": false
  },
  {
    "opponent": "Hull City",
    "competition": "Premier League",
    "date": "2027-04-10",
    "time": "15:00",
    "venue": "Old Trafford",
    "isHome": true
  },
  {
    "opponent": "Ipswich Town",
    "competition": "Premier League",
    "date": "2027-04-17",
    "time": "15:00",
    "venue": "Portman Road",
    "isHome": false
  },
  {
    "opponent": "Crystal Palace",
    "competition": "Premier League",
    "date": "2027-04-24",
    "time": "15:00",
    "venue": "Old Trafford",
    "isHome": true
  },
  {
    "opponent": "Coventry City",
    "competition": "Premier League",
    "date": "2027-05-01",
    "time": "15:00",
    "venue": "Coventry Building Society Arena",
    "isHome": false
  },
  {
    "opponent": "Bournemouth",
    "competition": "Premier League",
    "date": "2027-05-08",
    "time": "15:00",
    "venue": "Vitality Stadium",
    "isHome": false
  },
  {
    "opponent": "Leeds United",
    "competition": "Premier League",
    "date": "2027-05-15",
    "time": "15:00",
    "venue": "Old Trafford",
    "isHome": true
  },
  {
    "opponent": "Tottenham Hotspur",
    "competition": "Premier League",
    "date": "2027-05-23",
    "time": "15:00",
    "venue": "Tottenham Hotspur Stadium",
    "isHome": false
  },
  {
    "opponent": "Fulham",
    "competition": "Premier League",
    "date": "2027-05-30",
    "time": "16:00",
    "venue": "Old Trafford",
    "isHome": true
  }
]
ngOnInit() {
  this.footballService.getMatches().subscribe({
    next: (response: any) => {
      if (response?.matches) {
        // Map API payload to clean match objects
        
        const formatted = response.matches.map((m: any) => {
          let outcome = null;
          const isHome = m.homeTeam.id === 66; // 66 is Manchester United
          const matchDate = new Date(m.utcDate);
const mufcScore = isHome ? m.score.fullTime.home : m.score.fullTime.away;
    const oppScore = isHome ? m.score.fullTime.away : m.score.fullTime.home;
    
          if (mufcScore > oppScore) outcome = 'WIN';
          else if (mufcScore < oppScore) outcome = 'LOSS';
          else outcome = 'DRAW';
          return {
            opponent: isHome ? m.awayTeam.name : m.homeTeam.name,
            competition: m.competition.name,
            // Format local date and time automatically
            date: matchDate.toISOString().split('T')[0],
            time: matchDate.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
            venue: isHome ? 'Old Trafford' : `${m.homeTeam.name} Stadium`,
            isHome: isHome,
            status: m.status, // 'FINISHED', 'TIMED', or 'SCHEDULED'
            outcome: outcome, // 'WIN', 'LOSS', or 'DRAW'
            score: m.status === 'FINISHED' 
              ? `${m.score.fullTime.home} - ${m.score.fullTime.away}` 
              : null
          };
        });

        // Set signal value
        this.fixturesNew.set(formatted);
      }

      // Log signal value using ()
      console.log('Fetched Fixtures:', this.fixturesNew());
      this.isLoading.set(false);
    },
    error: (err) => {
      console.error('Failed to load matches from Edge Function:', err);
      this.isLoading.set(false);
    }
  });
}
}
