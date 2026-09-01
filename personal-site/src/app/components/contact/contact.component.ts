import { Component } from '@angular/core';
import { SupabaseService } from '../../services/supabase.service';

@Component({
  selector: 'app-contact',
  templateUrl: './contact.component.html',
  styleUrls: ['./contact.component.css']
})
export class ContactComponent {
  isSending = false;
  statusMessage = '';

  constructor(private supabaseService: SupabaseService) {}

  async onSubmit(name: string, email: string, message: string) {
    if (!name || !email || !message) {
      alert("Please fill in all fields");
      return;
    }

    this.isSending = true;
    
    const { error } = await this.supabaseService.supabase
      .from('contact_messages')
      .insert([{ name, email, message }]);

    this.isSending = false;

    if (error) {
      this.statusMessage = "Oops! Something went wrong.";
    } else {
      this.statusMessage = "Message sent successfully!";
      // Clear the form here if needed
    }
  }
}