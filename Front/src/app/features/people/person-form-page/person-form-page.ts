import { Component, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { DemoStore, PersonDraft } from '../../../shared/demo-store.service';

@Component({
  imports: [FormsModule, RouterLink],
  selector: 'app-person-form-page',
  styleUrl: './person-form-page.scss',
  templateUrl: './person-form-page.html',
})
export class PersonFormPage {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  protected readonly store = inject(DemoStore);
  private readonly personId = this.route.snapshot.paramMap.get('id');
  protected readonly isEditing = this.personId !== null;
  protected readonly draft: PersonDraft;

  constructor() {
    const person = this.personId ? this.store.findPerson(this.personId) : undefined;
    this.draft = person
      ? {
          id: person.id,
          tipoPersonaId: person.tipoPersonaId,
          tipoDocumentoId: person.tipoDocumentoId,
          programaId: person.programaId,
          numeroDocumento: person.numeroDocumento,
          nombres: person.nombres,
          apellidos: person.apellidos,
          correo: person.correo,
          codigoInstitucional: person.codigoInstitucional,
          activo: person.activo,
        }
      : {
          tipoPersonaId: 'TP-1',
          tipoDocumentoId: 'TD-1',
          programaId: 'DEP-1',
          numeroDocumento: '',
          nombres: '',
          apellidos: '',
          correo: '',
          codigoInstitucional: '',
          activo: true,
        };
  }

  protected save(): void {
    const person = this.store.savePerson(this.draft);
    void this.router.navigate(['/personas', person.id, 'foto']);
  }
}
