import { NgModule } from '@angular/core';
import { BrowserModule } from '@angular/platform-browser';

import { AppRoutingModule } from './app-routing.module';
import { AppComponent } from './app.component';
import { HomeComponent } from './components/home/home.component';
import { AboutComponent } from './components/about/about.component';
import { GalleryComponent } from './components/gallery/gallery.component';
import { ContactComponent } from './components/contact/contact.component';
import { BrowserAnimationsModule } from '@angular/platform-browser/animations';

import { MatSidenavModule } from '@angular/material/sidenav';
import { MatToolbarModule } from '@angular/material/toolbar';
import { MatListModule } from '@angular/material/list';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatDialogModule } from '@angular/material/dialog';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner'; 

import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { FormsModule } from '@angular/forms';
import { QuillModule } from 'ngx-quill';

import { UploadDialogComponent } from './upload-dialog/upload-dialog.component';
import { EditDialogComponent } from './edit-dialog/edit-dialog.component';
import { InboxComponent } from './component/inbox/inbox.component';

import { HttpClientModule } from '@angular/common/http';
import { BlogComponent } from './components/blog/blog.component';


import { MarkdownModule } from 'ngx-markdown';
import { PostDetailComponent } from './components/post-detail/post-detail.component';
import { FixtureDialogComponent } from './components/fixture-dialog/fixture-dialog.component';
import { RoadmapComponent } from './components/roadmap/roadmap.component';
import { SpotifyNowPlayingComponent } from './components/spotify-now-playing/spotify-now-playing.component';

import { RubiksCubeComponent } from './components/rubiks-cube/rubiks-cube.component';
import { SpeedcubingTimerComponent } from './components/speedcubing-timer.component/speedcubing-timer.component.component';
import { GuestbookComponent } from './components/guestbook/guestbook.component';
import { ShiftCalendarComponent } from './component/shift-calendar/shift-calendar.component';
import { OcrExtractorComponent } from './components/ocr-extractor/ocr-extractor.component';
import { VisitorsComponent } from './components/visitors/visitors.component';
import { MatTableModule } from '@angular/material/table';
import { MatPaginatorModule } from '@angular/material/paginator';
import { MatSortModule } from '@angular/material/sort';

@NgModule({
  declarations: [
    AppComponent,
    HomeComponent,
    AboutComponent,
    GalleryComponent,
    ContactComponent,
    UploadDialogComponent,
    EditDialogComponent,
    InboxComponent,
    BlogComponent,
    PostDetailComponent,
    FixtureDialogComponent,
    GuestbookComponent,
    VisitorsComponent,
    
    
    
    
    
    
  ],
  imports: [
    BrowserModule,
    AppRoutingModule,
    BrowserAnimationsModule,
    MatSidenavModule,
    MatToolbarModule,
    MatListModule,
    MatIconModule,
    HttpClientModule,

    MatButtonModule,
    MatCardModule,
    MatDialogModule,
    MatButtonModule,
    MatFormFieldModule,
    MatInputModule,
    FormsModule,
    MatProgressBarModule,
    MatProgressSpinnerModule,
    SpotifyNowPlayingComponent,
    SpeedcubingTimerComponent,
    MatTableModule,
    MatPaginatorModule,
    MatSortModule,
    MatProgressBarModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    MatIconModule,
QuillModule.forRoot({
      modules: {
        toolbar: [['bold', 'italic', 'underline'], ['link', 'image']]
      }
    }),
    MarkdownModule.forRoot(),
    RubiksCubeComponent,
    ShiftCalendarComponent,
  ],
  providers: [],
  bootstrap: [AppComponent]
})
export class AppModule { }
