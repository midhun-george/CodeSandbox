import { SupabaseService } from '../../services/supabase.service'; // Adjust the path to your service file
import { Component } from '@angular/core';

@Component({
  selector: 'app-blog',
  templateUrl: './blog.component.html',
  styleUrls: ['./blog.component.css']
})
export class BlogComponent {
  tempThumbnailUrl: string = '';
markdownText: string = '';
  isLoggedIn = false;
showEditor:boolean = false;
posts:any =[];
postTitle:any='';
blogContent: string = '';
constructor(private supabaseService: SupabaseService) { }
selectedFileName: string = 'No file chosen';
  previewUrl: string | ArrayBuffer | null = null;
  selectedFile: File | null = null;

  handleImage(event: Event): void {
    // 1. Cast the event target to get access to the 'files' array
    const input = event.target as HTMLInputElement;

    if (input.files && input.files.length > 0) {
      this.selectedFile = input.files[0];
      
      // 2. Update the filename for the UI
      this.selectedFileName = this.selectedFile.name;

      // 3. Optional: Create a preview URL for the image
      const reader = new FileReader();
      reader.onload = () => {
        this.previewUrl = reader.result;
      };
      reader.readAsDataURL(this.selectedFile);
    }
  }
async ngOnInit(){
  const { data } = await this.supabaseService.supabase.auth.getSession();
    
  this.isLoggedIn = !!data.session;
  this.fetchPosts();
}

async uploadThumbnail(event: any) {
  const file = event.target.files[0];
  if (!file) return;

  const filePath = `blog-thumbnails/${Date.now()}_${file.name}`;

  const { data, error } = await this.supabaseService.supabase.storage
    .from('gallery-images')
    .upload(filePath, file);

  if (data) {
    const { data: urlData } = this.supabaseService.supabase.storage
      .from('gallery-images')
      .getPublicUrl(filePath);
    
    this.tempThumbnailUrl = urlData.publicUrl;
  }
}

toggleEditor() {
  this.showEditor = !this.showEditor;
}


  onEditorChange(event: any) {
    // You can see the HTML output in your console while you type
    console.log('Current HTML:', event.html);
  }
async fetchPosts() {
    const { data, error } = await this.supabaseService.supabase
      .from('posts')
      .select('*')
      .order('created_at', { ascending: false });

    if (data) this.posts = data;
    console.log(data);
  }
  async createNewPost() {
  const { data, error } = await this.supabaseService.supabase
    .from('posts')
    .insert([{ 
      title: 'New Post Title', 
      content: 'Start typing here...',
      is_published: false 
    }])
    .select();
    
  // Navigate to an editor page or open a modal
}

async saveBlogPost() {
    if (!this.blogContent) return;

    const { error } = await this.supabaseService.supabase
      .from('posts')
      .insert([{ 
        title: this.postTitle, // You can add a title input later
        content: this.blogContent,
        thumbnail_url: this.tempThumbnailUrl, // Save the URL here
        is_published: true 
      }]);

    if (!error) {
      this.markdownText = ''; // Clear the editor
      this.fetchPosts();      // Refresh the list
    }
  }


  async deletePost(postId: string | number, event: Event) {
  event.stopPropagation(); // Prevents clicking the card/link

  const confirmed = confirm('Are you sure you want to delete this post?');
  if (!confirmed) return;

  const { error } = await this.supabaseService.supabase
    .from('posts')
    .delete()
    .eq('id', postId);

  if (error) {
    console.error('Error deleting post:', error);
    alert('Failed to delete post.');
    return;
  }

  // Remove the deleted post from the local UI array immediately
  this.posts = this.posts.filter((p: any) => p.id !== postId);
}
}
