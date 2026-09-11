import { Component, HostListener, OnInit, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatIconModule } from '@angular/material/icon';
import { RubiksCubeComponent } from '../../components/rubiks-cube/rubiks-cube.component';

export interface Solve {
  id: string;
  timeMs: number;
  scramble: string;
  date: string;
}

export type TimerState = 'IDLE' | 'HOLDING' | 'READY' | 'RUNNING';

@Component({
  selector: 'app-speedcubing-timer',
  standalone: true,
  imports: [CommonModule, MatIconModule, RubiksCubeComponent],
  templateUrl: './speedcubing-timer.component.component.html',
  styleUrls: ['./speedcubing-timer.component.component.css']
})
export class SpeedcubingTimerComponent implements OnInit {
  activeTab = signal<'timer' | 'algorithms'>('timer');
  timerState = signal<TimerState>('IDLE');
  displayTime = signal<number>(0);
  currentScramble = signal<string>('');
  solves = signal<Solve[]>([]);

  private holdTimeout: any;
  private intervalId: any;
  private startTime = 0;

  // Parity algorithms reference
  algorithms = [
    {
      puzzle: '4x4 & 5x5',
      name: 'OLL Parity (Flipped Edge)',
      notation: `Rw U2 x Rw U2 Rw U2 Rw' U2 Lw U2 Rw' U2 Rw U2 Rw' U2 Rw'`,
      desc: 'Fixes single flipped edge parity before top layer orientation.'
    },
    {
      puzzle: '4x4',
      name: 'PLL Parity (Opposite Edge Swap)',
      notation: `2R2 U2 2R2 Uw2 2R2 2U2`,
      desc: 'Swaps two opposite edge pairs in the final layer.'
    },
    {
      puzzle: '4x4',
      name: 'PLL Parity (Adjacent Edge Swap)',
      notation: `(R U R' U') (PLL Parity) (U R U' R')`,
      desc: 'Swaps two adjacent edge pairs in the final layer.'
    },
    {
      puzzle: '5x5',
      name: '5x5 Middle Edge Flip (Last 2 Edges)',
      notation: `Rw U2 x Rw U2 Rw U2 3Rw U2 Lw U2 Rw' U2 Rw U2 Rw' U2 Rw'`,
      desc: 'Flips the middle edge piece of a composite edge without disturbing corners.'
    },
    {
      puzzle: '5x5',
      name: '5x5 Center 2x1 Bar Swap',
      notation: `Rw U Rw' U Rw U2 Rw'`,
      desc: 'Commutator to insert a 2x1 center bar into the top face.'
    }
  ];

  // Statistics computations
  bestTime = computed(() => {
    const times = this.solves().map(s => s.timeMs);
    return times.length ? Math.min(...times) : null;
  });

  ao5 = computed(() => this.calculateAverage(5));
  ao12 = computed(() => this.calculateAverage(12));

  ngOnInit() {
    this.generateScramble();
    const saved = localStorage.getItem('speedcubing_solves');
    if (saved) {
      this.solves.set(JSON.parse(saved));
    }
  }

  generateScramble() {
    const moves = ['R', 'L', 'U', 'D', 'F', 'B'];
    const modifiers = ['', "'", '2'];
    const scramble: string[] = [];
    let lastMove = '';

    for (let i = 0; i < 20; i++) {
      let move = moves[Math.floor(Math.random() * moves.length)];
      while (move === lastMove) {
        move = moves[Math.floor(Math.random() * moves.length)];
      }
      const modifier = modifiers[Math.floor(Math.random() * modifiers.length)];
      scramble.push(`${move}${modifier}`);
      lastMove = move;
    }
    this.currentScramble.set(scramble.join(' '));
  }

  @HostListener('window:keydown', ['$event'])
  onKeyDown(event: KeyboardEvent) {
    if (event.code !== 'Space' || this.activeTab() !== 'timer') return;
    event.preventDefault();

    if (this.timerState() === 'RUNNING') {
      this.stopTimer();
      return;
    }

    if (this.timerState() === 'IDLE') {
      this.timerState.set('HOLDING');
      this.holdTimeout = setTimeout(() => {
        if (this.timerState() === 'HOLDING') {
          this.timerState.set('READY');
        }
      }, 400); // 400ms hold time to arm timer
    }
  }

  @HostListener('window:keyup', ['$event'])
  onKeyUp(event: KeyboardEvent) {
    if (event.code !== 'Space' || this.activeTab() !== 'timer') return;
    event.preventDefault();

    if (this.timerState() === 'HOLDING') {
      clearTimeout(this.holdTimeout);
      this.timerState.set('IDLE');
    } else if (this.timerState() === 'READY') {
      this.startTimer();
    }
  }

  startTimer() {
    this.timerState.set('RUNNING');
    this.startTime = performance.now();
    this.intervalId = setInterval(() => {
      this.displayTime.set(performance.now() - this.startTime);
    }, 10);
  }

  stopTimer() {
    clearInterval(this.intervalId);
    const finalTime = performance.now() - this.startTime;
    this.displayTime.set(finalTime);
    this.timerState.set('IDLE');

    const newSolve: Solve = {
      id: crypto.randomUUID(),
      timeMs: finalTime,
      scramble: this.currentScramble(),
      date: new Date().toISOString()
    };

    const updated = [newSolve, ...this.solves()];
    this.solves.set(updated);
    localStorage.setItem('speedcubing_solves', JSON.stringify(updated));
    this.generateScramble();
  }

  deleteSolve(id: string) {
    const updated = this.solves().filter(s => s.id !== id);
    this.solves.set(updated);
    localStorage.setItem('speedcubing_solves', JSON.stringify(updated));
  }

  clearAllSolves() {
    if (!confirm('Clear all recorded times?')) return;
    this.solves.set([]);
    localStorage.removeItem('speedcubing_solves');
  }

  calculateAverage(size: number): number | null {
    const list = this.solves();
    if (list.length < size) return null;
    const window = list.slice(0, size).map(s => s.timeMs);
    window.sort((a, b) => a - b);
    
    // Trim fastest & slowest for WCA standard average
    const trimmed = window.slice(1, -1);
    const sum = trimmed.reduce((acc, curr) => acc + curr, 0);
    return sum / trimmed.length;
  }

  formatTime(ms: number | null): string {
    if (ms === null || isNaN(ms)) return '--';
    const totalSeconds = ms / 1000;
    const minutes = Math.floor(totalSeconds / 60);
    const seconds = Math.floor(totalSeconds % 60);
    const hundredths = Math.floor((ms % 1000) / 10);

    const pad = (n: number) => n.toString().padStart(2, '0');

    if (minutes > 0) {
      return `${minutes}:${pad(seconds)}.${pad(hundredths)}`;
    }
    return `${seconds}.${pad(hundredths)}`;
  }
}