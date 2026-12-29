import { Component, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { CardStatus, DemoStore } from '../../../shared/demo-store.service';

@Component({
  imports: [FormsModule, RouterLink],
  selector: 'app-cards-page',
  styleUrl: './cards-page.scss',
  templateUrl: './cards-page.html',
})
export class CardsPage {
  protected readonly store = inject(DemoStore);
  protected searchTerm = '';
  protected statusFilter: CardStatus | 'Todos' = 'Todos';

  protected get filteredCards() {
    const query = this.searchTerm.trim().toLowerCase();
    return this.store.cards().filter((card) => {
      const matchesQuery = `${card.id} ${card.personName} ${card.documentNumber}`
        .toLowerCase()
        .includes(query);
      return matchesQuery && (this.statusFilter === 'Todos' || card.status === this.statusFilter);
    });
  }
}
