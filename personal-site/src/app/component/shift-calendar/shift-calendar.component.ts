import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { SupabaseService } from '../../services/supabase.service';

export interface ShiftConfig {
  id?: string;
  user_name: string;
  start_date: string;
  days_on: number;
  days_off: number;
  shift_title: string;
  color_code: string;
  entry_type?: 'SHIFT' | 'OT' | 'LEAVE';
  notes?: string;
}

export interface ShiftBadgeItem {
  id?: string | number;
  name: string;
  title: string;
  color: string;
  isOn: boolean;
  type: 'SHIFT' | 'OT' | 'LEAVE';
  notes?: string;
}

export interface CalendarDay {
  date: Date;
  isCurrentMonth: boolean;
  isToday: boolean;
  shifts: ShiftBadgeItem[];
}

export interface QuickEntryForm {
  date: string;
  end_date?: string;
  user_name: string;
  type: 'OT' | 'LEAVE';
  notes: string;
}

export interface PatternPreset {
  id: string;
  name: string;
  daysOn: number;
  daysOff: number;
  title: string;
  color: string;
}

@Component({
  selector: 'app-shift-calendar',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './shift-calendar.component.html',
  styleUrls: ['./shift-calendar.component.css']
})
export class ShiftCalendarComponent implements OnInit {
  currentDate: Date = new Date();
  schedules: ShiftConfig[] = [];
  calendarGrid: CalendarDay[] = [];
  selectedUser: string = 'ALL';

  selectedPresetId: string = '4-4';

  shiftPresets: PatternPreset[] = [
    { id: 'custom', name: 'Custom Rotation', daysOn: 4, daysOff: 4, title: 'Custom Shift', color: '#3B82F6' },
    { id: '4-4', name: '4 On / 4 Off (Continental)', daysOn: 4, daysOff: 4, title: '4-on / 4-off', color: '#2563eb' },
    { id: '5-2', name: '5 On / 2 Off (Standard Mon-Fri)', daysOn: 5, daysOff: 2, title: '5-on / 2-off', color: '#0d9488' },
    { id: '4-3', name: '4 On / 3 Off (Compressed)', daysOn: 4, daysOff: 3, title: '4-on / 3-off', color: '#7c3aed' },
    { id: '6-3', name: '6 On / 3 Off (Fast Rotation)', daysOn: 6, daysOff: 3, title: '6-on / 3-off', color: '#d97706' },
    { id: '2-2', name: '2 On / 2 Off (Pitman Sub-cycle)', daysOn: 2, daysOff: 2, title: '2-on / 2-off', color: '#4f46e5' }
  ];

  monthNames = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'
  ];

  newShift: ShiftConfig = {
    user_name: '',
    start_date: new Date().toISOString().split('T')[0],
    days_on: 4,
    days_off: 4,
    shift_title: '4-on / 4-off',
    color_code: '#3B82F6',
    entry_type: 'SHIFT',
    notes: ''
  };

  showForm: boolean = false;
  isSaving: boolean = false;

  showQuickModal: boolean = false;
  quickEntry: QuickEntryForm = {
    date: '',
    end_date: '',
    user_name: '',
    type: 'OT',
    notes: ''
  };

  constructor(private supabaseService: SupabaseService) {}

  async ngOnInit() {
    await this.loadSchedules();
  }

  onPresetChange() {
    if (this.selectedPresetId === 'custom') return;

    const preset = this.shiftPresets.find(p => p.id === this.selectedPresetId);
    if (!preset) return;

    this.newShift.days_on = preset.daysOn;
    this.newShift.days_off = preset.daysOff;
    this.newShift.shift_title = preset.title;
    this.newShift.color_code = preset.color;
  }

  get availableUsers(): string[] {
    if (!this.schedules) return [];

    const userMap = new Map<string, string>();
    for (const s of this.schedules) {
      if (s.user_name) {
        const normalized = s.user_name.trim().toLowerCase();
        if (!userMap.has(normalized)) {
          userMap.set(normalized, s.user_name.trim());
        }
      }
    }
    return Array.from(userMap.values());
  }

  async loadSchedules() {
    try {
      const data = await this.supabaseService.getWorkSchedules();
      this.schedules = data || [];
    } catch (err) {
      console.error('Error fetching schedules:', err);
      this.schedules = [];
    } finally {
      this.generateCalendar();
    }
  }

  generateCalendar() {
    const year = this.currentDate.getFullYear();
    const month = this.currentDate.getMonth();

    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);

    const startDayOfWeek = firstDay.getDay();
    const totalDays = lastDay.getDate();

    const today = new Date();
    const days: CalendarDay[] = [];

    // Previous month padding
    for (let i = startDayOfWeek - 1; i >= 0; i--) {
      const prevDate = new Date(year, month, -i);
      days.push({
        date: prevDate,
        isCurrentMonth: false,
        isToday: false,
        shifts: this.calculateShiftsForDate(prevDate)
      });
    }

    // Current month days
    for (let day = 1; day <= totalDays; day++) {
      const activeDate = new Date(year, month, day);
      const isToday = activeDate.toDateString() === today.toDateString();
      days.push({
        date: activeDate,
        isCurrentMonth: true,
        isToday,
        shifts: this.calculateShiftsForDate(activeDate)
      });
    }

    this.calendarGrid = days;
  }

  calculateShiftsForDate(date: Date): ShiftBadgeItem[] {
    if (!this.schedules || this.schedules.length === 0) return [];

    const activeSchedules = this.selectedUser === 'ALL'
      ? this.schedules
      : this.schedules.filter(s => s.user_name?.toLowerCase() === this.selectedUser.toLowerCase());

    const userMap = new Map<string, ShiftConfig[]>();
    for (const item of activeSchedules) {
      if (!item.user_name) continue;
      const key = item.user_name.trim().toLowerCase();
      const list = userMap.get(key) || [];
      list.push(item);
      userMap.set(key, list);
    }

    const results: ShiftBadgeItem[] = [];

    userMap.forEach((userConfigs) => {
      const displayName = userConfigs[0].user_name;

      const singleDayEntry = userConfigs.find(config => {
        const type = config.entry_type || 'SHIFT';
        if (type !== 'OT' && type !== 'LEAVE') return false;

        const [sYear, sMonth, sDay] = config.start_date.split('-').map(Number);
        return (
          date.getFullYear() === sYear &&
          date.getMonth() === sMonth - 1 &&
          date.getDate() === sDay
        );
      });

      if (singleDayEntry) {
        const type = singleDayEntry.entry_type as 'OT' | 'LEAVE';
        results.push({
          id: singleDayEntry.id,
          name: displayName,
          title: singleDayEntry.shift_title || (type === 'OT' ? 'Overtime' : 'Leave'),
          color: singleDayEntry.color_code || (type === 'OT' ? '#f59e0b' : '#ef4444'),
          isOn: type === 'OT',
          type,
          notes: singleDayEntry.notes
        });
        return;
      }

      const shiftPattern = userConfigs.find(c => (c.entry_type || 'SHIFT') === 'SHIFT');
      if (shiftPattern) {
        const [sYear, sMonth, sDay] = shiftPattern.start_date.split('-').map(Number);
        const targetUtc = Date.UTC(date.getFullYear(), date.getMonth(), date.getDate());
        const startUtc = Date.UTC(sYear, sMonth - 1, sDay);

        const diffDays = Math.floor((targetUtc - startUtc) / (1000 * 60 * 60 * 24));
        const cycleLength = shiftPattern.days_on + shiftPattern.days_off;

        let cyclePos = diffDays % cycleLength;
        if (cyclePos < 0) cyclePos += cycleLength;

        const isOn = cyclePos < shiftPattern.days_on;

        results.push({
          id: shiftPattern.id,
          name: displayName,
          title: shiftPattern.shift_title,
          color: shiftPattern.color_code,
          isOn,
          type: 'SHIFT',
          notes: shiftPattern.notes
        });
      }
    });

    return results;
  }

  onUserFilterChange() {
    this.generateCalendar();
  }

  // --- STATS & MONTHLY METRIC GETTERS ---

  get todayShift(): ShiftBadgeItem | null {
    if (!this.schedules || this.schedules.length === 0) return null;
    const today = new Date();
    const shifts = this.calculateShiftsForDate(today);
    return shifts.length ? shifts[0] : null;
  }

  get nextOffDate(): Date | null {
    if (!this.schedules || this.schedules.length === 0) return null;

    const checkDate = new Date();
    const todayIsOff = !this.todayShift?.isOn;
    const maxSafetyLimit = 60;

    let iterations = 0;
    if (todayIsOff) {
      while (iterations < maxSafetyLimit) {
        const shifts = this.calculateShiftsForDate(checkDate);
        if (shifts.length > 0 && shifts[0].isOn) break;
        checkDate.setDate(checkDate.getDate() + 1);
        iterations++;
      }
    }

    iterations = 0;
    while (iterations < maxSafetyLimit) {
      const shifts = this.calculateShiftsForDate(checkDate);
      if (shifts.length > 0 && !shifts[0].isOn) {
        return checkDate;
      }
      checkDate.setDate(checkDate.getDate() + 1);
      iterations++;
    }

    return null;
  }

  get currentMonthCells(): CalendarDay[] {
    return this.calendarGrid.filter(cell => cell.isCurrentMonth);
  }

  get monthlyWorkDaysCount(): number {
    return this.currentMonthCells.filter(cell =>
      cell.shifts.some(s => s.type === 'SHIFT' && s.isOn)
    ).length;
  }

  get monthlyLeaveCount(): number {
    return this.currentMonthCells.filter(cell =>
      cell.shifts.some(s => s.type === 'LEAVE')
    ).length;
  }

  get monthlyOTStats(): { count: number; totalHours: number } {
    let count = 0;
    let totalHours = 0;

    this.currentMonthCells.forEach(cell => {
      cell.shifts.forEach(s => {
        if (s.type === 'OT') {
          count++;
          const match = s.notes ? s.notes.match(/(\d+(\.\d+)?)/) : null;
          if (match) {
            totalHours += parseFloat(match[1]);
          }
        }
      });
    });

    return { count, totalHours };
  }

  goToToday() {
    this.currentDate = new Date();
    this.generateCalendar();
  }

  changeMonth(delta: number) {
    this.currentDate = new Date(this.currentDate.getFullYear(), this.currentDate.getMonth() + delta, 1);
    this.generateCalendar();
  }

  // --- FULL ENTRY FORM LOGIC ---

  async saveNewShift() {
  if (!this.newShift.user_name || !this.newShift.start_date) return;

  this.isSaving = true;
  try {
    await this.supabaseService.createWorkSchedule(this.newShift);

    // 1. Reset the preset dropdown state back to default
    this.selectedPresetId = '4-4';

    // 2. Reset the shift model defaults
    this.newShift = {
      user_name: '',
      start_date: new Date().toISOString().split('T')[0],
      days_on: 4,
      days_off: 4,
      shift_title: '4-on / 4-off',
      color_code: '#2563eb', // Matches the 4-on / 4-off preset color
      entry_type: 'SHIFT',
      notes: ''
    };

    this.showForm = false;
    await this.loadSchedules();
  } catch (err) {
    console.error('Error saving new shift:', err);
    alert('Failed to save shift entry. Please check your network and try again.');
  } finally {
    this.isSaving = false;
  }
}

  onEntryTypeChange() {
    if (this.newShift.entry_type === 'OT') {
      this.newShift.shift_title = 'Overtime';
      this.newShift.days_on = 1;
      this.newShift.days_off = 0;
    } else if (this.newShift.entry_type === 'LEAVE') {
      this.newShift.shift_title = 'Leave';
      this.newShift.days_on = 1;
      this.newShift.days_off = 0;
    } else {
      this.newShift.shift_title = '4-on / 4-off';
      this.newShift.days_on = 4;
      this.newShift.days_off = 4;
    }
  }

  // --- DATE-CLICK QUICK MODAL LOGIC ---

  onDateCellClick(cell: CalendarDay) {
    const d = cell.date;
    const year = d.getFullYear();
    const month = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    const formattedDate = `${year}-${month}-${day}`;

    const defaultUser = (this.selectedUser !== 'ALL' && this.selectedUser)
      ? this.selectedUser
      : (this.availableUsers[0] || '');

    this.quickEntry = {
      date: formattedDate,
      end_date: formattedDate,
      user_name: defaultUser,
      type: 'OT',
      notes: ''
    };

    this.showQuickModal = true;
  }

  closeQuickModal() {
    this.showQuickModal = false;
  }

  calculateLeaveSpanDays(): number {
    if (!this.quickEntry.date || !this.quickEntry.end_date) return 1;
    const start = new Date(this.quickEntry.date);
    const end = new Date(this.quickEntry.end_date);
    const diffTime = end.getTime() - start.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24)) + 1;
    return diffDays > 0 ? diffDays : 1;
  }

  async saveQuickEntry() {
    if (!this.quickEntry.user_name) {
      alert('Please specify or select a user name.');
      return;
    }

    this.isSaving = true;

    try {
      if (this.quickEntry.type === 'LEAVE' && this.quickEntry.end_date && this.quickEntry.end_date > this.quickEntry.date) {
        const [sY, sM, sD] = this.quickEntry.date.split('-').map(Number);
        const [eY, eM, eD] = this.quickEntry.end_date.split('-').map(Number);

        const curr = new Date(sY, sM - 1, sD);
        const end = new Date(eY, eM - 1, eD);

        const entriesToCreate: ShiftConfig[] = [];

        while (curr <= end) {
          const y = curr.getFullYear();
          const m = String(curr.getMonth() + 1).padStart(2, '0');
          const dayStr = String(curr.getDate()).padStart(2, '0');

          entriesToCreate.push({
            user_name: this.quickEntry.user_name,
            shift_title: 'Leave',
            start_date: `${y}-${m}-${dayStr}`,
            days_on: 1,
            days_off: 0,
            color_code: '#ef4444',
            entry_type: 'LEAVE',
            notes: this.quickEntry.notes || 'Leave'
          });

          curr.setDate(curr.getDate() + 1);
        }

        await Promise.all(entriesToCreate.map(entry => this.supabaseService.createWorkSchedule(entry)));
      } else {
        const payload: ShiftConfig = {
          user_name: this.quickEntry.user_name,
          shift_title: this.quickEntry.type === 'OT' ? 'Overtime' : 'Leave',
          start_date: this.quickEntry.date,
          days_on: 1,
          days_off: 0,
          color_code: this.quickEntry.type === 'OT' ? '#f59e0b' : '#ef4444',
          entry_type: this.quickEntry.type,
          notes: this.quickEntry.notes || (this.quickEntry.type === 'OT' ? 'Overtime' : 'Leave')
        };

        await this.supabaseService.createWorkSchedule(payload);
      }

      this.closeQuickModal();
      await this.loadSchedules();
    } catch (err) {
      console.error('Error saving entry:', err);
      alert('Failed to save entries. Please try again.');
    } finally {
      this.isSaving = false;
    }
  }

  // --- ACTIONS & UTILITIES ---

  async deleteEntry(shift: ShiftBadgeItem, event: Event) {
    event.stopPropagation();

    if (!shift.id) return;

    const confirmDelete = confirm(`Are you sure you want to delete this ${shift.type} entry for ${shift.name}?`);
    if (!confirmDelete) return;

    try {
      await this.supabaseService.deleteWorkSchedule(shift.id as string);
      await this.loadSchedules();
    } catch (err) {
      console.error('Error deleting entry:', err);
      alert('Failed to delete the entry.');
    }
  }

  hasOnShift(cell: CalendarDay): boolean {
    return cell.shifts && cell.shifts.some(s => s.isOn || s.type === 'OT');
  }

  hasOffShift(cell: CalendarDay): boolean {
    return cell.shifts && cell.shifts.length > 0 && cell.shifts.every(s => !s.isOn && s.type !== 'OT');
  }

  trackByDate(_index: number, cell: CalendarDay): string {
    return cell.date.toISOString();
  }

  trackByShiftId(index: number, shift: ShiftBadgeItem): string {
    return (shift.id ? String(shift.id) : `${shift.name}-${shift.type}-${index}`);
  }
}