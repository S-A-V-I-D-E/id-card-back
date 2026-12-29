import { Component, inject } from '@angular/core';
import { Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { DemoStore } from '../../demo-store.service';

@Component({
  imports: [RouterLink, RouterLinkActive, RouterOutlet],
  selector: 'app-app-shell',
  styleUrl: './app-shell.scss',
  templateUrl: './app-shell.html',
})
export class AppShell {
  protected readonly store = inject(DemoStore);
  private readonly router = inject(Router);

  protected logout(): void {
    this.store.logout();
    void this.router.navigate(['/login']);
  }
}
