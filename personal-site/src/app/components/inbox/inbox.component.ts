import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common'; // Import this
import { SupabaseService } from '../../services/supabase.service';

@Component({
  selector: 'app-inbox',
  templateUrl: './inbox.component.html',
  imports: [CommonModule],
  standalone: true,
  styleUrls: ['./inbox.component.css']
})
export class InboxComponent implements OnInit {
  messages: any[] = [];
  loading = true;

  constructor(private supabaseService: SupabaseService) {}

  async ngOnInit() {
    const { data, error } = await this.supabaseService.supabase
      .from('contact_messages')
      .select('*')
      .order('created_at', { ascending: false });

    if (data) {
      this.messages = data;
    }
    this.loading = false;
  }

  async deleteMessage(id: string) {
    await this.supabaseService.supabase
      .from('contact_messages')
      .delete()
      .eq('id', id);
    
    this.messages = this.messages.filter(m => m.id !== id);
  }
}