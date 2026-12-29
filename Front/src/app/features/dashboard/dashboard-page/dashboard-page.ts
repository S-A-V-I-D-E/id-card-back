import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { DemoStore } from '../../../shared/demo-store.service';

@Component({
  imports: [RouterLink],
  selector: 'app-dashboard-page',
  styleUrl: './dashboard-page.scss',
  templateUrl: './dashboard-page.html',
})
export class DashboardPage {
  protected readonly store = inject(DemoStore);
}
