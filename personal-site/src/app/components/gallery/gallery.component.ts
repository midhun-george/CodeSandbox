import { Component, HostListener, signal } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { SupabaseService } from '../../services/supabase.service'; // Adjust the path to your service file
import { UploadDialogComponent } from 'src/app/upload-dialog/upload-dialog.component';
import { EditDialogComponent } from 'src/app/edit-dialog/edit-dialog.component';
@Component({
  selector: 'app-gallery',
  templateUrl: './gallery.component.html',
  styleUrls: ['./gallery.component.css']
})
export class GalleryComponent {
  images: any[] = [];
  isLoginVisible = false;
  private tapCount = 0;
  isUploading = false;
  activeTab = signal<'photos' | 'videos'>('photos');

  // Inject the service here
  constructor(private supabase: SupabaseService, private dialog: MatDialog) { }

  isAdmin = false;

  setTab(tab: 'photos' | 'videos') {
    this.activeTab.set(tab);
  }

  async ngOnInit() {

    this.loadImages();
    this.checkUserStatus();

    const { data } = await this.supabase.auth.getUser();
    if (data.user?.email === 'midhun.george777@gmail.com') {
      this.isAdmin = true;
    }
  }
  // This is the function the HTML was looking for!
  openUploadDialog() {
    const dialogRef = this.dialog.open(UploadDialogComponent, {
      width: '400px',

    });

    dialogRef.afterClosed().subscribe(result => {
      console.log('The dialog was closed', result);
      // If a file was uploaded, you might want to refresh your gallery here
    });
  }


  editImage(image: any) {
    const dialogRef = this.dialog.open(EditDialogComponent, {
      width: '400px',
      data: { ...image } // We send a copy of the image data to the dialog
    });

    dialogRef.afterClosed().subscribe(updatedData => {
      if (updatedData) {
        this.saveImageChanges(updatedData);
      }
    });
  }

  async saveImageChanges(updatedImage: any) {
    // This calls your Supabase service to update the database
    //const { error } = await this.supabase.updateImage(updatedImage.id, updatedImage);

   // if (!error) {
      // Refresh your gallery list to show the new title/data
      this.loadImages();
   // } else {
      //alert('Error updating image: ' + error.message);
    //}
  }

  async saveUpdate(updatedImage: any) {
    // Call the method you just created in the service
    const { error } = await this.supabase.updateImage(updatedImage.id, {
      title: updatedImage.title
    });

    if (error) {
      console.error(error);
    } else {
      this.loadImages();
    }
  }
  async loadImages() {
    try {
      const data = await this.supabase.getImages();
      if (data) {
        debugger;
        const videoExtensions = ['.mp4', '.mov', '.webm', '.avi'];
        // If your Supabase table has a 'type' column:
        // Filter photos: files that DON'T end in video extensions
      const photoList = data.filter(item => 
        !videoExtensions.some(ext => item.image_url.toLowerCase().endsWith(ext))
      );

      // Filter videos: files that DO end in video extensions
      const videoList = data.filter(item => 
        videoExtensions.some(ext => item.image_url.toLowerCase().endsWith(ext))
      );

      this.photos.set(photoList);
      this.videos.set(videoList);
        
        // OR: If you have separate fetch methods:
        // this.photos.set(await this.supabaseService.getImages());
        // this.videos.set(await this.supabaseService.getVideos());
      }
    } catch (error) {
      console.error('Error loading studio media:', error);
    }
  }


  async deleteImage(image: any) {
  const id = image.id;
  const path = image.storage_path;
  const confirmed = confirm(`Delete "${image.title}" permanently?`);
  
  if (confirmed) {
    try {
      await this.supabase.deleteImageRecord(image.id, image.storage_path);
      
      // Update the UI: Filter out the deleted image from the local list
      this.images = this.images.filter(img => img.id !== image.id);
      
      alert('Image deleted successfully');
    } catch (error: any) {
      console.error('Delete failed:', error.message);
      alert('Error deleting image: ' + error.message);
    }
  }
}
  
async onFileSelected(event: any) {
  const file = event.target.files[0];
  console.log('Selected file:', file); // DEBUG: Check if this is a File object
  
  if (!file) {
    alert("No file selected.");
    return;
  }

  const title = prompt('Enter a title:');
  if (title) {
    try {
      this.isUploading = true;
      await this.supabase.uploadImage(file, title);
      this.loadImages();
    } catch (err) {
      console.error("Upload failed at component level:", err);
    } finally {
      this.isUploading = false;
    }
  }
}
async downloadImage(imageUrl: string, title: string) {
  try {
    // 1. Fetch the image data
    const response = await fetch(imageUrl);
    const blob = await response.blob();
    
    // 2. Create a temporary 'local' URL for the blob
    const url = window.URL.createObjectURL(blob);
    
    // 3. Create a hidden link and click it to trigger the download
    const link = document.createElement('a');
    link.href = url;
    link.download = `${title || 'download'}.jpg`; // Name of the file
    
    document.body.appendChild(link);
    link.click();
    
    // 4. Cleanup
    document.body.removeChild(link);
    window.URL.revokeObjectURL(url);
  } catch (error) {
    console.error('Download failed:', error);
    alert('Could not download image. Check your internet connection.');
  }
}
async checkUserStatus() {
  const { data } = await this.supabase.auth.getSession();
  this.isAdmin = !!data.session; // true if logged in, false if not
}


async handleLogin(email: string, pass: string) {
  const { data, error } = await this.supabase.signIn(email, pass);
  
  if (error) {
    alert("Login failed: " + error.message);
  } else {
    this.isAdmin = true; // This will show the FAB and Delete buttons!
  }
}
photos = signal<any[]>([])

videos= signal<any[]>([])

  // 3. Define the selected photo for the lightbox
  selectedPhoto = signal<any | null>(null);
async handleLogout() {
  await this.supabase.signOut();
  this.isAdmin = false;
  window.location.reload(); // Refresh to hide all admin tools
}

@HostListener('window:keydown.l', ['$event'])
toggleLogin() {
  this.isLoginVisible = true;
}

openLightbox(photo: any) {
    this.selectedPhoto.set(photo);
  }

  closeLightbox() {
    this.selectedPhoto.set(null);
  }


mobileSecretEntry() {
  this.tapCount++;
  if (this.tapCount >= 5) {
    this.isLoginVisible = true;
    this.tapCount = 0;
  }
  // Reset if you don't tap fast enough
  setTimeout(() => this.tapCount = 0, 2000);
}

// Keep your existing 'L' logic for Desktop
@HostListener('window:keydown', ['$event'])
handleKeyPress(event: KeyboardEvent) {
  if (event.key.toLowerCase() === 'l') {
    this.isLoginVisible = !this.isLoginVisible;
  }
}
}


