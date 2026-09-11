import { Component, OnInit, OnDestroy } from '@angular/core';
import { SupabaseService } from '../../services/supabase.service';
import { RealtimeChannel } from '@supabase/supabase-js';

export interface GuestbookEntry {
  id: string;
  created_at: string;
  name: string;
  message: string;
  avatar: string;
}

@Component({
  selector: 'app-guestbook',
  templateUrl: './guestbook.component.html',
  styleUrls: ['./guestbook.component.css']
})
export class GuestbookComponent implements OnInit, OnDestroy {
  entries: GuestbookEntry[] = [];
  isLoggedIn: boolean = false;
  isSubmitting: boolean = false;

  authorName: string = '';
  messageText: string = '';
  selectedEmoji: string = '👋';

  availableEmojis: string[] = ['👋', '🚀', '🔥', '💻', '⚽', '⚡', '☕', '🌟'];

  private realtimeChannel!: RealtimeChannel;

  constructor(private supabaseService: SupabaseService) {}

  async ngOnInit() {
    const { data } = await this.supabaseService.supabase.auth.getSession();
    this.isLoggedIn = !!data.session;

    await this.fetchEntries();
    this.subscribeToRealtime();
  }

  async fetchEntries() {
    const { data, error } = await this.supabaseService.supabase
      .from('guestbook')
      .select('*')
      .order('created_at', { ascending: false });

    if (!error && data) {
      this.entries = data;
    }
  }

  subscribeToRealtime() {
    this.realtimeChannel = this.supabaseService.supabase
      .channel('public:guestbook')
      .on(
        'postgres_changes',
        { event: 'INSERT', schema: 'public', table: 'guestbook' },
        (payload) => {
          this.entries = [payload.new as GuestbookEntry, ...this.entries];
        }
      )
      .on(
        'postgres_changes',
        { event: 'DELETE', schema: 'public', table: 'guestbook' },
        (payload) => {
          this.entries = this.entries.filter((item) => item.id !== payload.old['id']);
        }
      )
      .subscribe();
  }

  async submitMessage() {
    if (!this.authorName.trim() || !this.messageText.trim() || this.isSubmitting) return;

    this.isSubmitting = true;

    const { error } = await this.supabaseService.supabase.from('guestbook').insert([
      {
        name: this.authorName.trim(),
        message: this.messageText.trim(),
        avatar: this.selectedEmoji
      }
    ]);

    this.isSubmitting = false;

    if (!error) {
      this.authorName = '';
      this.messageText = '';
      this.selectedEmoji = '👋';
    }
  }

  async deleteEntry(id: string) {
    if (!confirm('Delete this message?')) return;

    const { error } = await this.supabaseService.supabase
      .from('guestbook')
      .delete()
      .eq('id', id);

    if (!error) {
      this.entries = this.entries.filter((item) => item.id !== id);
    }
  }

  ngOnDestroy() {
    if (this.realtimeChannel) {
      this.supabaseService.supabase.removeChannel(this.realtimeChannel);
    }
  }
}