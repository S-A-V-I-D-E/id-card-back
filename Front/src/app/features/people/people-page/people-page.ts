import { Component, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { DemoStore } from '../../../shared/demo-store.service';

@Component({
  imports: [FormsModule, RouterLink],
  selector: 'app-people-page',
  styleUrl: './people-page.scss',
  templateUrl: './people-page.html',
})
export class PeoplePage {
  protected readonly store = inject(DemoStore);
  protected searchTerm = '';

  protected get filteredPeople() {
    const query = this.searchTerm.trim().toLowerCase();
    return this.store
      .people()
      .filter((person) =>
        `${this.store.personName(person)} ${person.numeroDocumento} ${this.store.personTypeName(person.tipoPersonaId)}`
          .toLowerCase()
          .includes(query),
      );
  }
}
