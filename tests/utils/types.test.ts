import { InterestPoint, Geometry, SecurityMeasure } from '../../types';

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
      lat: 48.5734,
      lng: 7.7521,
      equipmentType: 'Barrières Vauban',
      title: 'Measure 1',
      comment: 'Comment 1',
      installDate: new Date('2023-01-01').toISOString(),
      uninstallDate: null,
    };

    expect(measure.equipmentType).toBeDefined();
  });
});