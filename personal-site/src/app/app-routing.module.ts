import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { HomeComponent } from './components/home/home.component';
import { AboutComponent } from './components/about/about.component';
import { GalleryComponent } from './components/gallery/gallery.component';
import { ContactComponent } from './components/contact/contact.component';
import { InboxComponent } from './components/inbox/inbox.component';
import { BlogComponent } from './components/blog/blog.component';
import { PostDetailComponent } from './components/post-detail/post-detail.component';
import { RoadmapComponent } from './components/roadmap/roadmap.component';
import { SpeedcubingTimerComponent } from './components/speedcubing-timer.component/speedcubing-timer.component.component';
import { GuestbookComponent } from './components/guestbook/guestbook.component';
import { ShiftCalendarComponent } from './component/shift-calendar/shift-calendar.component';
import { OcrExtractorComponent } from './components/ocr-extractor/ocr-extractor.component';
import { VisitorsComponent } from './components/visitors/visitors.component';

const routes: Routes = [
  { path: '', component: HomeComponent, pathMatch: 'full' },
  { path: 'about', component: AboutComponent },
  { path: 'gallery', component: GalleryComponent },
  { path: 'contact', component: ContactComponent },
  { path: 'inbox', component: InboxComponent },
  { path: 'blog', component: BlogComponent },
  {path:'roadmap', component:RoadmapComponent},
  {path:'cube', component:SpeedcubingTimerComponent},
  {path:'guestbook', component:GuestbookComponent},
  {path:'schedule', component:ShiftCalendarComponent},
  { path: 'blog/:id', component: PostDetailComponent },
  { path: 'visitor', component: VisitorsComponent },
  { path: 'ocr', component: OcrExtractorComponent },
];

@NgModule({
  imports: [RouterModule.forRoot(routes)],
  exports: [RouterModule]
})
export class AppRoutingModule { }
