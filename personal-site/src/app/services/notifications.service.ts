import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';
import { SupabaseService } from './supabase.service';

@Injectable({
  providedIn: 'root'
})
export class NotificationsService {
  private hasNewBlogSubject = new BehaviorSubject<boolean>(false);
  private hasNewGallerySubject = new BehaviorSubject<boolean>(false);

  hasNewBlog$ = this.hasNewBlogSubject.asObservable();
  hasNewGallery$ = this.hasNewGallerySubject.asObservable();

  constructor(private supabaseService: SupabaseService) {
    this.checkForUpdates();
  }

  async checkForUpdates() {
    await Promise.all([
      this.checkSection('posts', 'created_at', 'last_viewed_blog', this.hasNewBlogSubject),
      // Use 'portfolio_images' matching your SupabaseService table constant
      this.checkSection('portfolio_images', 'created_at', 'last_viewed_gallery', this.hasNewGallerySubject)
    ]);
  }

  private async checkSection(
    table: string, 
    dateColumn: string, 
    storageKey: string, 
    subject: BehaviorSubject<boolean>
  ) {
    try {
      // Calls the getLatestCreatedAt method on SupabaseService
      const latestDateStr = await this.supabaseService.getLatestCreatedAt(table, dateColumn);
      if (!latestDateStr) {
        subject.next(false);
        return;
      }

      const latestTime = new Date(latestDateStr).getTime();
      const lastViewed = Number(localStorage.getItem(storageKey) || 0);

      // Flag true if a new record has been created since the last recorded view
      subject.next(latestTime > lastViewed);
    } catch (err) {
      console.error(`Error checking ${table} updates:`, err);
      subject.next(false);
    }
  }

  markAsViewed(section: 'gallery' | 'blog') {
    const key = section === 'blog' ? 'last_viewed_blog' : 'last_viewed_gallery';
    const subject = section === 'blog' ? this.hasNewBlogSubject : this.hasNewGallerySubject;

    localStorage.setItem(key, Date.now().toString());
    subject.next(false);
  }
}