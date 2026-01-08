import { InterestPoint, Geometry, SecurityMeasure, People, Team } from '../../types';

describe('Type Validations', () => {
  it('should validate InterestPoint structure', () => {
    const point: InterestPoint = {
      id: '123',
      order: 1,
      lat: 48.5734,
      lng: 7.7521,
      title: 'Test',
      comment: 'Comment',
      images: [],
    };

    expect(point.id).toBeDefined();
    expect(typeof point.lat).toBe('number');
    expect(typeof point.lng).toBe('number');
    expect(Array.isArray(point.images)).toBe(true);
  });

  it('should validate SecurityMeasure structure', () => {
    const measure: SecurityMeasure = {
      id: '123',
      order: 1,
      pos: { x: 10, y: 20 },
      equipment: {
        id: 'eq1',
        name: 'Barrière Vauban',
        isPolyline: false,
        length: null,
        description: 'A security barrier',
      },
      equipmentCount: 5,
      comment: 'Test measure',
      title: 'Measure 1',
      installDate: new Date('2023-01-01').toISOString(),
      uninstallDate: null,
      install: true,
      uninstall: false,
    };

    expect(measure.equipment).toBeDefined();
  });

  it('should validate People structure', () => {
    const person: People = {
      id: 'p1',
      firstName: 'John',
      lastName: 'Doe',
      email: 'john.doe@example.com',
    };

    expect(person.id).toBeDefined();
    expect(typeof person.firstName).toBe('string');
    expect(typeof person.lastName).toBe('string');
    expect(typeof person.email).toBe('string');
  });

  it('should validate Team structure', () => {
    const team: Team = {
      id: 't1',
      number: '1',
      name: 'Alpha Team',
      members: [
        {
          id: 'p1',
          firstName: 'John',
          lastName: 'Doe',
          email: 'john.doe@example.com',
        },
      ],
    };

    expect(team.id).toBeDefined();
    expect(typeof team.name).toBe('string');
    expect(Array.isArray(team.members)).toBe(true);
    expect(team.members.length).toBe(1);
    expect(team.members[0].firstName).toBe('John');
  });
});