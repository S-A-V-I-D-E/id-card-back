import { Component, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { CardStatus, DemoStore } from '../../../shared/demo-store.service';

@Component({
  imports: [FormsModule, RouterLink],
  selector: 'app-card-detail-page',
  styleUrl: './card-detail-page.scss',
  templateUrl: './card-detail-page.html',
})
export class CardDetailPage {
  private readonly route = inject(ActivatedRoute);
  private readonly store = inject(DemoStore);
  private readonly cardId = this.route.snapshot.paramMap.get('id') ?? '';
  protected get card() {
    return this.store.findCard(this.cardId);
  }
  protected selectedStatus: CardStatus = this.card?.status ?? 'Activo';
  protected reason = '';
  protected message = '';

  protected updateStatus(): void {
    if (!this.card) {
      this.message = 'No se encontró el carné en los datos de demostración.';
      return;
    }

    if (!this.reason.trim()) {
      this.message = 'Escribe un motivo de ejemplo para continuar.';
      return;
    }

    this.store.setCardStatus(this.card.id, this.selectedStatus);
    this.message = 'Estado actualizado solo en memoria; no se registró historial en el backend.';
  }
}
