import { Component, inject } from '@angular/core';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { DemoStore } from '../../../shared/demo-store.service';

@Component({
  imports: [RouterLink],
  selector: 'app-generate-card-page',
  styleUrl: './generate-card-page.scss',
  templateUrl: './generate-card-page.html',
})
export class GenerateCardPage {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  protected readonly store = inject(DemoStore);
  protected readonly person = this.store.findPerson(this.route.snapshot.paramMap.get('id') ?? '');
  protected message = '';

  protected generate(): void {
    if (!this.person) {
      this.message = 'No se encontró la persona para esta demostración.';
      return;
    }

    const card = this.store.issueCard(this.person.id);
    if (!card) {
      this.message = 'No fue posible crear el registro de demostración.';
      return;
    }

    void this.router.navigate(['/carnets', card.id, 'vista-previa']);
  }
}
