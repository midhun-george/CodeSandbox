import { platformBrowserDynamic } from '@angular/platform-browser-dynamic';
import { Buffer } from 'buffer';

import { AppModule } from './app/app.module';

// Force Buffer and global into the window object
(window as any).global = window;
(window as any).Buffer = Buffer;
(window as any).process = {
  env: { DEBUG: undefined },
  version: '',
  nextTick: (fn: any) => setTimeout(fn, 0),
};

platformBrowserDynamic().bootstrapModule(AppModule)
  .catch(err => console.error(err));
