import { Injectable, NgZone } from '@angular/core';
import { createClient, SupabaseClient } from '@supabase/supabase-js';
import { environment } from '../../environments/environment';
import { BehaviorSubject } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class SupabaseService {
  public supabase!: SupabaseClient;
  public authStatus$ = new BehaviorSubject<boolean>(false);

  constructor(private ngZone: NgZone) {
    // Run initialization outside Angular's zone for performance
    this.supabase = this.ngZone.runOutsideAngular(() => {
      return createClient(environment.supabaseUrl, environment.supabaseKey, {
        db: { schema: 'public' },
        auth: {
          autoRefreshToken: true,
          persistSession: true,
          detectSessionInUrl: true,
          storageKey: 'my-portfolio-auth'
        }
      });
    });

    // Listen for auth changes
    this.supabase.auth.onAuthStateChange((event, session) => {
      this.ngZone.run(() => {
        this.authStatus$.next(!!session);
      });
    });
  }

  get auth() {
    return this.supabase.auth;
  }

  // --- STORAGE HELPERS ---

  cleanFileName(fullName: string): string {
    if (fullName.includes('_')) {
      return fullName.split('_').slice(1).join('_');
    }
    return fullName;
  }


  // --- DATABASE OPERATIONS ---

 // inside supabase.service.ts

// 1. Get all images from the new table
async getImages() {
  const { data, error } = await this.supabase
    .from('portfolio_images')
    .select('*')
    .order('created_at', { ascending: false });

  if (error) throw error;
  return data;
}

// 2. Updated Upload logic
async uploadImage(file: File, title: string) {
  // Use a simple filename for the bucket root
  const fileName = `${Date.now()}_${file.name.replace(/\s+/g, '_')}`;

  // Upload to the 'gallery-images' bucket
  const { error: uploadError } = await this.supabase.storage
    .from('gallery-images')
    .upload(fileName, file);

  if (uploadError) throw uploadError;

  // Get the Public URL
  const { data: { publicUrl } } = this.supabase.storage
    .from('gallery-images')
    .getPublicUrl(fileName);

  // Insert into the new 'portfolio_images' table
  const { error: dbError } = await this.supabase
    .from('portfolio_images')
    .insert({
      title: title,
      image_url: publicUrl,
      storage_path: fileName // This matches our new schema
    });

  if (dbError) throw dbError;
}

// 3. Updated Delete logic
async deleteImageRecord(id: string, storagePath: string) {
  // Delete file from storage
  await this.supabase.storage.from('gallery-images').remove([storagePath]);

  // Delete record from DB
  const { error } = await this.supabase
    .from('portfolio_images')
    .delete()
    .eq('id', id);

  if (error) throw error;
}


//need to chnge
async updateImage(id: string, updates: any) {
    return await this.supabase
      .from('gallery')
      .update(updates)
      .eq('id', id);
  }

  // --- AUTH & USER ---

  async getUser() {
    const { data: { user } } = await this.supabase.auth.getUser();
    return user;
  }

  async signIn(email: string, pass: string) {
    return await this.supabase.auth.signInWithPassword({
      email: email,
      password: pass,
    });
  }

  async signOut() {
    await this.supabase.auth.signOut();
  }

  // --- ANALYTICS & STATS ---

  async incrementVisitCount() {
    if (window.location.hostname === 'localhost') return;
    const { error } = await this.supabase.rpc('increment_visits', { row_id: 'total_visits' });
    if (error) console.error('Error incrementing visits:', error);
  }

  async getVisitCount() {
    const { data } = await this.supabase
      .from('site_stats')
      .select('count')
      .eq('id', 'total_visits')
      .single();
    return data ? data.count : 0;
  }
}