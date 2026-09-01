import { Component } from '@angular/core';
import { ActivatedRoute } from '@angular/router'; // 1. Import this
import { SupabaseService } from '../../services/supabase.service';


@Component({
  selector: 'app-post-detail',
  templateUrl: './post-detail.component.html',
  styleUrls: ['./post-detail.component.css']
})
export class PostDetailComponent {

  post: any;
  loading: boolean = true;

  // 2. Inject 'route' and your Supabase service here
  constructor(
    private route: ActivatedRoute, 
    private supabase: SupabaseService
  ) {}


  async ngOnInit() {
  const id = this.route.snapshot.paramMap.get('id');
  const { data } = await this.supabase.supabase.from('posts')
    .select('*')
    .eq('id', id)
    .single();
  this.post = data;
}
}
