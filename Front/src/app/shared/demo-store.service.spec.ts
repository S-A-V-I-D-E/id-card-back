import { DemoStore } from './demo-store.service';

describe('DemoStore', () => {
  it('resolves ER-backed catalog IDs for presentation', () => {
    const store = new DemoStore();
    const person = store.findPerson('P-1001');

    if (!person) {
      throw new Error('Expected demo person to exist');
    }

    expect(store.personName(person)).toBe('Valentina Rojas Méndez');
    expect(store.documentTypeName(person.tipoDocumentoId)).toBe('Cédula');
    expect(store.personTypeName(person.tipoPersonaId)).toBe('Estudiante');
    expect(store.dependencyName(person.programaId)).toBe('Ingeniería de Sistemas');
  });

  it('preserves the associated photo when saving an edited person', () => {
    const store = new DemoStore();
    const person = store.findPerson('P-1001');
    if (!person) {
      throw new Error('Expected demo person to exist');
    }
    store.setPhoto(person.id, 'blob:demo-photo');

    const updated = store.savePerson({
      tipoPersonaId: person.tipoPersonaId,
      tipoDocumentoId: person.tipoDocumentoId,
      programaId: person.programaId,
      numeroDocumento: person.numeroDocumento,
      nombres: 'Valentina',
      apellidos: 'Rojas',
      correo: person.correo,
      codigoInstitucional: person.codigoInstitucional,
      activo: person.activo,
      id: person.id,
    });

    expect(updated.fotoUrl).toBe('blob:demo-photo');
    expect(store.personName(updated)).toBe('Valentina Rojas');
  });
});
