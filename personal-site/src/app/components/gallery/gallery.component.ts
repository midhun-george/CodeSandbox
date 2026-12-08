import { Component, HostListener, signal, TemplateRef, ViewChild, ViewContainerRef, OnInit, OnDestroy } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { SupabaseService } from '../../services/supabase.service';
import { UploadDialogComponent } from 'src/app/upload-dialog/upload-dialog.component';
import { EditDialogComponent } from 'src/app/edit-dialog/edit-dialog.component';
import { Overlay, OverlayRef } from '@angular/cdk/overlay';
import { TemplatePortal } from '@angular/cdk/portal';
import * as ExifReader from 'exifreader';
import { RealtimeChannel } from '@supabase/supabase-js';

@Component({
  selector: 'app-gallery',
  templateUrl: './gallery.component.html',
  styleUrls: ['./gallery.component.css']
})
export class GalleryComponent implements OnInit, OnDestroy {
  @ViewChild('lightboxTemplate') lightboxTemplate!: TemplateRef<any>;
  private overlayRef: OverlayRef | null = null;
  private realtimeChannel: RealtimeChannel | null = null;
  
  images: any[] = [];
  isLoginVisible = false;
  private tapCount = 0;
  isUploading = false;
  isAdmin = false;

  activeTab = signal<'photos' | 'videos'>('photos');
  photos = signal<any[]>([]);
  videos = signal<any[]>([]);
  selectedPhoto = signal<any | null>(null);

  constructor(
    private supabase: SupabaseService, 
    private dialog: MatDialog,
    private overlay: Overlay,
    private viewContainerRef: ViewContainerRef
  ) {}

  async ngOnInit() {
    this.loadImages();
    this.checkUserStatus();
    this.setupRealtimeSubscription();

    const { data } = await this.supabase.auth.getUser();
    if (data.user?.email === 'midhun.george777@gmail.com') {
      this.isAdmin = true;
    }
  }

  ngOnDestroy() {
    if (this.realtimeChannel) {
      this.supabase.supabase.removeChannel(this.realtimeChannel);
    }
  }

  setupRealtimeSubscription() {
    // Listen for UPDATE events on portfolio_images (when AI finishes generating tags/captions)
    this.realtimeChannel = this.supabase.supabase
      .channel('portfolio-images-updates')
      .on(
        'postgres_changes',
        { event: 'UPDATE', schema: 'public', table: 'portfolio_images' },
        (payload) => {
          const updatedRecord = payload.new as Record<string, any>;
          if (!updatedRecord || !updatedRecord['id']) return;

          // Update main photos signal array
          this.photos.update(current => 
            current.map(p => p.id === updatedRecord['id'] ? { ...p, ...updatedRecord } : p)
          );

          // Safely update active lightbox signal if user has this photo open
          const currentSelected = this.selectedPhoto();
          if (currentSelected && currentSelected.id === updatedRecord['id']) {
            this.selectedPhoto.set({ ...currentSelected, ...updatedRecord });
          }
        }
      )
      .subscribe();
  }

  setTab(tab: 'photos' | 'videos') {
    this.activeTab.set(tab);
  }

  openLightbox(photo: any) {
    this.selectedPhoto.set(photo);

    this.overlayRef = this.overlay.create({
      hasBackdrop: true,
      backdropClass: 'cdk-overlay-dark-backdrop',
      positionStrategy: this.overlay.position().global().centerHorizontally().centerVertically(),
      scrollStrategy: this.overlay.scrollStrategies.block()
    });

    const portal = new TemplatePortal(this.lightboxTemplate, this.viewContainerRef);
    this.overlayRef.attach(portal);

    this.overlayRef.backdropClick().subscribe(() => this.closeLightbox());
  }

  closeLightbox() {
    if (this.overlayRef) {
      this.overlayRef.dispose();
      this.overlayRef = null;
    }
    this.selectedPhoto.set(null);
  }

  openUploadDialog() {
    const dialogRef = this.dialog.open(UploadDialogComponent, {
      width: '400px'
    });

    dialogRef.afterClosed().subscribe((result:any) => {
      if (result) {
        this.loadImages();
      }
    });
  }

  editImage(image: any) {
    const dialogRef = this.dialog.open(EditDialogComponent, {
      width: '400px',
      data: { ...image }
    });

    dialogRef.afterClosed().subscribe((updatedData:any) => {
      if (updatedData) {
        this.saveUpdate(updatedData);
      }
    });
  }

  async saveUpdate(updatedImage: any) {
    try {
      await this.supabase.updateImage(updatedImage.id, {
        title: updatedImage.title,
        caption: updatedImage.caption,
        tags: updatedImage.tags
      });
      this.loadImages();
    } catch (error) {
      console.error('Error updating image record:', error);
      alert('Failed to save image changes.');
    }
  }

  async loadImages() {
    try {
      const data = await this.supabase.getImages();
      if (data) {
        const videoExtensions = ['.mp4', '.mov', '.webm', '.avi'];
        
        const photoList = data.filter(item => 
          !videoExtensions.some(ext => item.image_url?.toLowerCase().endsWith(ext))
        );

        const videoList = data.filter(item => 
          videoExtensions.some(ext => item.image_url?.toLowerCase().endsWith(ext))
        );

        this.photos.set(photoList);
        this.videos.set(videoList);
        this.images = data;
      }
    } catch (error) {
      console.error('Error loading studio media:', error);
    }
  }

  async deleteImage(image: any) {
    const confirmed = confirm(`Delete "${image.title || 'item'}" permanently?`);
    
    if (confirmed) {
      try {
        await this.supabase.deleteImageRecord(image.id, image.storage_path);
        
        this.photos.set(this.photos().filter(img => img.id !== image.id));
        this.videos.set(this.videos().filter(img => img.id !== image.id));
        
        alert('Item deleted successfully');
      } catch (error: any) {
        console.error('Delete failed:', error.message);
        alert('Error deleting item: ' + error.message);
      }
    }
  }

  async onFileSelected(event: any) {
  const file = event.target.files[0];
  if (!file) return;

  const title = prompt('Enter a title:');
  if (!title) return;

  let exifData: any = null;

  if (file.type.startsWith('image/')) {
    try {
      const tags = await ExifReader.load(file);

      // Helper to format raw aperture strings/numbers cleanly
      const rawAperture = tags['FNumber']?.description || '';
      const formattedAperture = rawAperture.replace(/^f\/?/i, '');

      // Helper to round raw focal length floats
      const rawFocal = parseFloat(tags['FocalLength']?.description || '');
      const formattedFocal = !isNaN(rawFocal) ? `${rawFocal.toFixed(1)} mm` : '';

      // Build draft metadata
      const rawExif = {
        camera: tags['Model']?.description || '',
        lens: tags['LensModel']?.description || '',
        aperture: formattedAperture ? `f/${formattedAperture}` : '',
        shutterSpeed: tags['ExposureTime']?.description || '',
        iso: tags['ISOSpeedRatings']?.description || '',
        focalLength: formattedFocal
      };

      // Strip empty string values from object
      const cleanedExif = Object.fromEntries(
        Object.entries(rawExif).filter(([_, value]) => value !== '')
      );

      // Only assign if at least one EXIF property exists
      if (Object.keys(cleanedExif).length > 0) {
        exifData = cleanedExif;
      }
    } catch (e) {
      console.warn('Could not read EXIF metadata:', e);
    }
  }

  try {
    this.isUploading = true;
    // Guaranteed to pass either a populated object or null
    await this.supabase.uploadImage(file, title, exifData);
    this.loadImages();
  } catch (err) {
    console.error('Upload failed at component level:', err);
    alert('Upload failed. Check storage permissions and bucket setup.');
  } finally {
    this.isUploading = false;
  }
}

  async downloadImage(imageUrl: string, title: string) {
    try {
      const response = await fetch(imageUrl);
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      
      const link = document.createElement('a');
      link.href = url;
      link.download = `${title || 'download'}.jpg`;
      
      document.body.appendChild(link);
      link.click();
      
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);
    } catch (error) {
      console.error('Download failed:', error);
      alert('Could not download image.');
    }
  }

  async checkUserStatus() {
    const { data } = await this.supabase.auth.getSession();
    this.isAdmin = !!data.session;
  }

  async handleLogin(email: string, pass: string) {
    const { data, error } = await this.supabase.signIn(email, pass);
    
    if (error) {
      alert('Login failed: ' + error.message);
    } else {
      this.isAdmin = true;
      this.isLoginVisible = false;
    }
  }

  async handleLogout() {
    await this.supabase.signOut();
    this.isAdmin = false;
    window.location.reload();
  }

  mobileSecretEntry() {
    this.tapCount++;
    if (this.tapCount >= 5) {
      this.isLoginVisible = true;
      this.tapCount = 0;
    }
    setTimeout(() => this.tapCount = 0, 2000);
  }

  @HostListener('window:keydown', ['$event'])
  handleKeyPress(event: KeyboardEvent) {
    if (event.key.toLowerCase() === 'l' && !this.isInputActive(event)) {
      this.isLoginVisible = !this.isLoginVisible;
    }
    if (this.selectedPhoto()) {
      if (event.key === 'Escape') this.closeLightbox();
      if (event.key === 'ArrowRight') this.navigatePhoto(1);
      if (event.key === 'ArrowLeft') this.navigatePhoto(-1);
      return;
    }
  }

  navigatePhoto(direction: number) {
    const currentList = this.photos();
    const currentPhoto = this.selectedPhoto();
    if (!currentPhoto) return;

    const currentIndex = currentList.findIndex(p => p.id === currentPhoto.id);
    if (currentIndex === -1) return;

    const nextIndex = (currentIndex + direction + currentList.length) % currentList.length;
    this.selectedPhoto.set(currentList[nextIndex]);
  }

  private isInputActive(event: KeyboardEvent): boolean {
    const target = event.target as HTMLElement;
    return target.tagName === 'INPUT' || target.tagName === 'TEXTAREA';
  }
}