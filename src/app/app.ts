import { Component, inject, signal } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { CounterStore } from './counter.store';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet],
  templateUrl: './app.html',
  styleUrl: './app.css'
})
export class App {
  protected readonly title = signal('signal-store-effect-testing');
  protected readonly counter = inject(CounterStore);
}
