import { Component, OnInit } from '@angular/core';
import { SupabaseService } from '../../services/supabase.service'; // Adjust path as needed

@Component({
  selector: 'app-about',
  templateUrl: './about.component.html',
  styleUrls: ['./about.component.css']
})
export class AboutComponent implements OnInit {
  isAdmin = false;
aboutImageUrl:any;
isLoggedIn: boolean = false;
  constructor(private supabaseService: SupabaseService) {}

  async ngOnInit() {
    // Check if the user is currently logged in to show the admin badge
    const { data } = await this.supabaseService.supabase.auth.getSession();
    this.isAdmin = !!data.session;
    this.isLoggedIn = !!data.session;

    this.loadAboutImage();
  }

  async loadAboutImage() {
    const { data, error } = await this.supabaseService.supabase
      .from('site_settings')
      .select('value')
      .eq('key', 'about_image')
      .single();

    if (data && data.value) {
      this.aboutImageUrl = data.value;
    } else {
      console.error('Error loading image or key not found:', error);
    }
  }

  async updateAboutImage(event: any) {
  const file = event.target.files[0];
  if (!file) return;

  // 1. Upload to Supabase Storage (reuse your 'uploads' bucket)
  const filePath = `system/about-profile.png`;
  const { data, error } = await this.supabaseService.supabase.storage
    .from('gallery-images')
    .upload(filePath, file, { upsert: true });

  // 2. Get Public URL
  const { data: urlData } = this.supabaseService.supabase.storage
    .from('gallery-images')
    .getPublicUrl(filePath);

  // 3. Update the 'site_settings' table
  await this.supabaseService.supabase
    .from('site_settings')
    .update({ value: urlData.publicUrl })
    .eq('key', 'about_image');
    
  this.aboutImageUrl = urlData.publicUrl;
}



}

