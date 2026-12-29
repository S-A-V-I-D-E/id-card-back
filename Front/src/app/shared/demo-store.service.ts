import { Injectable, signal } from '@angular/core';

export interface Person {
  id: string;
  tipoPersonaId: string;
  tipoDocumentoId: string;
  programaId: string;
  numeroDocumento: string;
  nombres: string;
  apellidos: string;
  correo: string;
  codigoInstitucional: string;
  fotoUrl?: string;
  activo: boolean;
}

export interface DemoCatalogEntry {
  id: string;
  nombre: string;
}

export type CardStatus = 'Activo' | 'Inactivo' | 'Vencido';

export interface Card {
  id: string;
  personId: string;
  personName: string;
  documentNumber: string;
  personType: string;
  status: CardStatus;
  issuedAt: string;
  expiresAt: string;
}

export type PersonDraft = Omit<Person, 'id' | 'fotoUrl'> & {
  id?: string;
};

@Injectable({ providedIn: 'root' })
export class DemoStore {
  readonly tiposDocumento: DemoCatalogEntry[] = [
    { id: 'TD-1', nombre: 'Cédula' },
    { id: 'TD-2', nombre: 'Tarjeta de identidad' },
    { id: 'TD-3', nombre: 'Pasaporte' },
  ];
  readonly tiposPersona: DemoCatalogEntry[] = [
    { id: 'TP-1', nombre: 'Estudiante' },
    { id: 'TP-2', nombre: 'Docente' },
    { id: 'TP-3', nombre: 'Administrativo' },
  ];
  readonly dependencias: DemoCatalogEntry[] = [
    { id: 'DEP-1', nombre: 'Ingeniería de Sistemas' },
    { id: 'DEP-2', nombre: 'Ciencias Básicas' },
    { id: 'DEP-3', nombre: 'Administración' },
  ];
  private readonly peopleState = signal<Person[]>([
    {
      id: 'P-1001',
      tipoPersonaId: 'TP-1',
      tipoDocumentoId: 'TD-1',
      programaId: 'DEP-1',
      numeroDocumento: '1020304050',
      nombres: 'Valentina',
      apellidos: 'Rojas Méndez',
      correo: 'valentina.rojas@example.test',
      codigoInstitucional: 'EST-001',
      activo: true,
    },
    {
      id: 'P-1002',
      tipoPersonaId: 'TP-2',
      tipoDocumentoId: 'TD-1',
      programaId: 'DEP-2',
      numeroDocumento: '1098765432',
      nombres: 'Mateo',
      apellidos: 'Cárdenas Ruiz',
      correo: 'mateo.cardenas@example.test',
      codigoInstitucional: 'DOC-018',
      activo: true,
    },
  ]);
  private readonly cardsState = signal<Card[]>([
    {
      id: 'DEMO-2026-001',
      personId: 'P-1001',
      personName: 'Valentina Rojas Méndez',
      documentNumber: '1020304050',
      personType: 'Estudiante',
      status: 'Activo',
      issuedAt: '2026-12-10',
      expiresAt: '2027-12-10',
    },
    {
      id: 'DEMO-2025-018',
      personId: 'P-1002',
      personName: 'Mateo Cárdenas Ruiz',
      documentNumber: '1098765432',
      personType: 'Docente',
      status: 'Vencido',
      issuedAt: '2025-02-01',
      expiresAt: '2026-02-01',
    },
  ]);
  private nextPersonNumber = 1003;
  private nextCardNumber = 2;

  readonly people = this.peopleState.asReadonly();
  readonly cards = this.cardsState.asReadonly();
  readonly currentUser = signal<string | null>(null);

  login(username: string, password: string): boolean {
    if (!username.trim() || !password.trim()) {
      return false;
    }

    this.currentUser.set(username.trim());
    return true;
  }

  logout(): void {
    this.currentUser.set(null);
  }

  findPerson(id: string): Person | undefined {
    return this.peopleState().find((person) => person.id === id);
  }

  personName(person: Person): string {
    return `${person.nombres} ${person.apellidos}`.trim();
  }

  documentTypeName(id: string): string {
    return this.catalogName(this.tiposDocumento, id);
  }

  personTypeName(id: string): string {
    return this.catalogName(this.tiposPersona, id);
  }

  dependencyName(id: string): string {
    return this.catalogName(this.dependencias, id);
  }

  savePerson(draft: PersonDraft): Person {
    const id = draft.id ?? `P-${this.nextPersonNumber++}`;
    const current = this.findPerson(id);
    const person: Person = {
      ...draft,
      id,
      ...(current?.fotoUrl ? { fotoUrl: current.fotoUrl } : {}),
    };

    this.peopleState.update((people) =>
      current ? people.map((item) => (item.id === id ? person : item)) : [...people, person],
    );
    return person;
  }

  setPhoto(personId: string, photoUrl: string): boolean {
    let updated = false;
    this.peopleState.update((people) =>
      people.map((person) => {
        if (person.id !== personId) {
          return person;
        }

        updated = true;
        return { ...person, fotoUrl: photoUrl };
      }),
    );
    return updated;
  }

  issueCard(personId: string): Card | undefined {
    const person = this.findPerson(personId);
    if (!person) {
      return undefined;
    }

    const card: Card = {
      id: `DEMO-2026-${String(++this.nextCardNumber).padStart(3, '0')}`,
      personId: person.id,
      personName: this.personName(person),
      documentNumber: person.numeroDocumento,
      personType: this.personTypeName(person.tipoPersonaId),
      status: 'Activo',
      issuedAt: '2026-12-29',
      expiresAt: '2027-12-29',
    };
    this.cardsState.update((cards) => [card, ...cards]);
    return card;
  }

  setCardStatus(cardId: string, status: CardStatus): boolean {
    let updated = false;
    this.cardsState.update((cards) =>
      cards.map((card) => {
        if (card.id !== cardId) {
          return card;
        }

        updated = true;
        return { ...card, status };
      }),
    );
    return updated;
  }

  findCard(id: string): Card | undefined {
    return this.cardsState().find((card) => card.id === id);
  }

  private catalogName(catalog: DemoCatalogEntry[], id: string): string {
    return catalog.find((item) => item.id === id)?.nombre ?? 'Sin catálogo';
  }
}
