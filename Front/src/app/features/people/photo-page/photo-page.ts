import { Component, inject } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { DemoStore } from '../../../shared/demo-store.service';

@Component({
  imports: [RouterLink],
  selector: 'app-photo-page',
  styleUrl: './photo-page.scss',
  templateUrl: './photo-page.html',
})
export class PhotoPage {
  protected readonly store = inject(DemoStore);
  protected readonly person = this.store.findPerson(
    inject(ActivatedRoute).snapshot.paramMap.get('id') ?? '',
  );
  protected previewUrl = this.person?.fotoUrl ?? '';
  protected get personName(): string {
    return this.person ? this.store.personName(this.person) : 'persona';
  }
  protected message = '';

  protected choosePhoto(event: Event): void {
    const input = event.target;
    if (!(input instanceof HTMLInputElement) || !input.files?.length) {
      return;
    }

    const file = input.files[0];
    if (!file.type.startsWith('image/')) {
      this.message = 'Selecciona un archivo de imagen válido.';
      return;
    }

    this.previewUrl = URL.createObjectURL(file);
    this.message = 'Vista previa lista. Aún no se ha subido a ningún servidor.';
  }

  protected savePhoto(): void {
    if (!this.person || !this.previewUrl) {
      this.message = 'Elige una imagen antes de continuar.';
      return;
    }

    this.store.setPhoto(this.person.id, this.previewUrl);
    this.message = 'Foto asociada a esta sesión de demostración.';
  }
}
