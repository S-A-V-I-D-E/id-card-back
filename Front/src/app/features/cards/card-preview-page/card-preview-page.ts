import { Component, inject } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { DemoStore } from '../../../shared/demo-store.service';

@Component({
  imports: [RouterLink],
  selector: 'app-card-preview-page',
  styleUrl: './card-preview-page.scss',
  templateUrl: './card-preview-page.html',
})
export class CardPreviewPage {
  private readonly route = inject(ActivatedRoute);
  protected readonly card = inject(DemoStore).findCard(
    this.route.snapshot.paramMap.get('id') ?? '',
  );
  protected notice = '';

  protected explainDownload(): void {
    this.notice =
      'La descarga de PDF/imagen requiere el endpoint real; este prototipo no genera archivos.';
  }
}
