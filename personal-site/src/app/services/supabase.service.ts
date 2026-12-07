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

  // Unified constants to prevent schema mismatch
  private readonly BUCKET_NAME = 'portfolio-images';
  private readonly TABLE_NAME = 'portfolio_images';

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
    this.supabase.auth.onAuthStateChange((_, session) => {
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

  // 1. Get all images from portfolio_images
  async getImages() {
    const { data, error } = await this.supabase
      .from(this.TABLE_NAME)
      .select('*')
      .order('created_at', { ascending: false });

    if (error) throw error;
    return data;
  }

  // 2. Upload image binary and write metadata
  async uploadImage(file: File, title: string, exifData: any = null) {
    try {
      // Generate unique file path
      const fileExt = file.name.split('.').pop();
      const fileName = `${Date.now()}_${Math.random().toString(36).substring(2)}.${fileExt}`;

      // Upload file to the 'portfolio-images' bucket
      const { error: storageError } = await this.supabase.storage
        .from(this.BUCKET_NAME)
        .upload(fileName, file);

      if (storageError) throw storageError;

      // Get Public URL
      const { data: urlData } = this.supabase.storage
        .from(this.BUCKET_NAME)
        .getPublicUrl(fileName);

      // Sanitize EXIF payload to avoid PostgREST type casting errors
      const isValidExif = exifData && typeof exifData === 'object' && Object.keys(exifData).length > 0;
      const sanitizedExif = isValidExif ? JSON.parse(JSON.stringify(exifData)) : null;

      // Save metadata record into 'portfolio_images'
      const { data: dbData, error: dbError } = await this.supabase
        .from(this.TABLE_NAME)
        .insert([
          {
            title: title,
            image_url: urlData.publicUrl,
            storage_path: fileName,
            exif: sanitizedExif
          }
        ])
        .select();

      if (dbError) throw dbError;

      return dbData;
    } catch (error) {
      console.error('Error in uploadImage service:', error);
      throw error;
    }
  }

  // 3. Delete image file and database record
  async deleteImageRecord(id: string, storagePath: string) {
    // Delete file from storage
    const { error: storageError } = await this.supabase.storage
      .from(this.BUCKET_NAME)
      .remove([storagePath]);

    if (storageError) console.warn('Could not delete storage file:', storageError);

    // Delete record from DB
    const { error: dbError } = await this.supabase
      .from(this.TABLE_NAME)
      .delete()
      .eq('id', id);

    if (dbError) throw dbError;
  }

  // 4. Update image record (tags, caption, alt_text, title)
  async updateImage(id: string, updates: any) {
    const { data, error } = await this.supabase
      .from(this.TABLE_NAME)
      .update(updates)
      .eq('id', id)
      .select();

    if (error) throw error;
    return data;
  }

  // 5. Realtime listener helper
  subscribeToImageUpdates(callback: (payload: any) => void) {
    return this.supabase
      .channel('portfolio_images_changes')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: this.TABLE_NAME },
        (payload) => {
          this.ngZone.run(() => callback(payload));
        }
      )
      .subscribe();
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
  get client(): SupabaseClient {
    return this.supabase;
  }

  async getVisitCount() {
    const { data } = await this.supabase
      .from('site_stats')
      .select('count')
      .eq('id', 'total_visits')
      .single();
    return data ? data.count : 0;
  }


  // --- SHIFT SCHEDULE METHODS ---

async getWorkSchedules() {
  const { data, error } = await this.supabase
    .from('work_schedules')
    .select('*')
    .order('created_at', { ascending: true });

  if (error) throw error;
  return data;
}

async createWorkSchedule(schedule: {
  user_name: string;
  start_date: string;
  days_on: number;
  days_off: number;
  shift_title: string;
  color_code: string;
}) {
  const { data, error } = await this.supabase
    .from('work_schedules')
    .insert([schedule])
    .select();

  if (error) throw error;
  return data;
}

async deleteWorkSchedule(id: string | number) {
  const targetId = String(id).trim();

  const { data, error } = await this.supabase
    .from('work_schedules')
    .delete()
    .eq('id', targetId)
    .select(); // Required so PostgREST returns deleted row data and verifies execution

  if (error) {
    console.error('Supabase Delete Error:', error);
    throw error;
  }

  // If data array is empty, RLS or ID mismatch blocked the delete
  if (!data || data.length === 0) {
    throw new Error('No row was deleted. Check Supabase Row Level Security (RLS) policies.');
  }

  return data;
}

// --- NOTIFICATION / METADATA HELPERS ---

  async getLatestCreatedAt(table: string, dateColumn: string = 'created_at'): Promise<string | null> {
    const targetTable = table === 'gallery' ? this.TABLE_NAME : table;

    const { data, error } = await this.supabase
      .from(targetTable)
      .select(dateColumn)
      .order(dateColumn, { ascending: false })
      .limit(1)
      .maybeSingle();

    if (error || !data) return null;

    // Typecast data to Record<string, any> to prevent index type errors on dynamic keys
    return (data as Record<string, any>)[dateColumn] ?? null;
  }

}

