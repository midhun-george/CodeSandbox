

import { Component, OnInit, ViewChild } from '@angular/core';
import { MatTableDataSource } from '@angular/material/table';
import { MatPaginator } from '@angular/material/paginator';
import { MatSort } from '@angular/material/sort';
import { SupabaseService } from '../../services/supabase.service';

export interface VisitorLog {
  id: number;
  place: string;
  city: string;
  country: string;
  path: string;
  user_agent: string;
  created_at: string;
}

@Component({
  selector: 'app-visitors',
  templateUrl: './visitors.component.html',
  styleUrls: ['./visitors.component.css']
})

export class VisitorsComponent implements OnInit {
  displayedColumns: string[] = ['created_at', 'place', 'city', 'country', 'path', 'actions'];
  dataSource = new MatTableDataSource<VisitorLog>([]);
  isLoading = false;
  selectedLog: VisitorLog | null = null;

  @ViewChild(MatPaginator) paginator!: MatPaginator;
  @ViewChild(MatSort) sort!: MatSort;

  constructor(private supabaseService: SupabaseService) {}

  ngOnInit(): void {
    this.fetchVisitorLogs();
  }

  async fetchVisitorLogs(): Promise<void> {
    this.isLoading = true;
    try {
      const { data, error } = await this.supabaseService.supabase
        .from('visitor_logs')
        .select('*')
        .order('created_at', { ascending: false })
        .limit(250);

      if (!error && data) {
        this.dataSource.data = data;
        this.dataSource.paginator = this.paginator;
        this.dataSource.sort = this.sort;
      } else if (error) {
        console.error('Error fetching visitor logs:', error.message);
      }
    } finally {
      this.isLoading = false;
    }
  }

  applyFilter(event: Event): void {
    const filterValue = (event.target as HTMLInputElement).value;
    this.dataSource.filter = filterValue.trim().toLowerCase();

    if (this.dataSource.paginator) {
      this.dataSource.paginator.firstPage();
    }
  }

  selectRow(row: VisitorLog): void {
    this.selectedLog = row;
  }

  closeDetail(): void {
    this.selectedLog = null;
  }

  exportToCSV(): void {
    if (!this.dataSource.data.length) return;

    const headers = ['ID', 'Timestamp', 'Place', 'City', 'Country', 'Path', 'User Agent'];
    const rows = this.dataSource.data.map(log => [
      log.id,
      `"${log.created_at}"`,
      `"${log.place || ''}"`,
      `"${log.city || ''}"`,
      `"${log.country || ''}"`,
      `"${log.path || ''}"`,
      `"${(log.user_agent || '').replace(/"/g, '""')}"`
    ]);

    const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map(e => e.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `visitor_logs_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  }

  // Add these methods inside VisitorInboxComponent:

async deleteLog(id: number): Promise<void> {
  const confirmed = confirm('Are you sure you want to delete this log entry?');
  if (!confirmed) return;

  try {
    const { error } = await this.supabaseService.supabase
      .from('visitor_logs')
      .delete()
      .eq('id', id);

    if (!error) {
      // Remove locally from table data
      this.dataSource.data = this.dataSource.data.filter(item => item.id !== id);
      if (this.selectedLog?.id === id) {
        this.selectedLog = null;
      }
    } else {
      console.error('Failed to delete log:', error.message);
    }
  } catch (err) {
    console.error('Delete operation error:', err);
  }
}

async clearAllLogs(): Promise<void> {
  const confirmed = confirm('Are you sure you want to CLEAR ALL visitor logs? This cannot be undone.');
  if (!confirmed) return;

  this.isLoading = true;
  try {
    // Delete all records with an id > 0
    const { error } = await this.supabaseService.supabase
      .from('visitor_logs')
      .delete()
      .neq('id', 0);

    if (!error) {
      this.dataSource.data = [];
      this.selectedLog = null;
    } else {
      console.error('Failed to clear logs:', error.message);
    }
  } catch (err) {
    console.error('Clear all error:', err);
  } finally {
    this.isLoading = false;
  }
}
}