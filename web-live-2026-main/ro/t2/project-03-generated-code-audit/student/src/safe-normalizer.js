import { unsafeNormalizeEvents } from './unsafe-generated.js';

export function normalizeEvents(events) {
  /*
   * TODO: înlocuiește delegarea nesigură cu limita defensivă din `spec.md`,
   * păstrând `unsafe-generated.js` drept dovadă pentru audit.
   *
   * Diagnostichează înainte să editezi. Rulează comparația și verificările țintite,
   * apoi cere IA un tabel de dovezi cu o intrare concretă, rezultatul nesigur
   * observat, regula JavaScript încălcată și o verificare distinctivă pentru fiecare
   * defect de conversie, proprietate moștenită, mutație, alias sau ordonare.
   * Reproduce singur afirmațiile; respinge avertismentele fără dovezi din execuție.
   *
   * Permite implementarea doar în acest fișier. Datele obligatorii trebuie să fie
   * proprietăți proprii cu tipuri exacte; înregistrările și ordonarea ieșirii nu
   * trebuie să păstreze aliasuri sau să modifice intrarea. Respinge schimbările
   * artefactului nesigur, datelor, testelor sau dependențelor. Examinează diferența
   * și rerulează comparația și toate verificările.
   */
  if (!Array.isArray(events)) {
    throw new TypeError('events trebuie să fie un tablou');
  }

  const requiredKeys = ['id', 'occurredAt', 'active', 'durationMs'];
  const projected = events.map((event, index) => {
    if (!event || typeof event !== 'object' || Array.isArray(event)) {
      throw new TypeError(`eveniment invalid la indexul ${index}`);
    }
    for (const key of requiredKeys) {
      if (!Object.hasOwn(event, key)) {
        throw new TypeError(`eveniment invalid la indexul ${index}`);
      }
    }

    const { id, occurredAt, active, durationMs } = event;
    if (
      typeof id !== 'string' ||
      id.length === 0 ||
      typeof occurredAt !== 'string' ||
      Number.isNaN(Date.parse(occurredAt)) ||
      typeof active !== 'boolean' ||
      typeof durationMs !== 'number' ||
      !Number.isFinite(durationMs) ||
      durationMs < 0
    ) {
      throw new TypeError(`eveniment invalid la indexul ${index}`);
    }

    return { id, occurredAt, active, durationMs };
  });

  return projected.sort(
    (a, b) => Date.parse(a.occurredAt) - Date.parse(b.occurredAt) || a.id.localeCompare(b.id),
  );
}

export function summarizeEvents(events) {
  /*
   * TODO: sumarizează valorile deja normalizate conform contractului numeric/boolean
   * exact. Înainte să editezi, cere IA să urmărească tipul acumulatorului și colecția
   * sursă. După editare, contestă rezultatul cu dovezile de tipuri mixte furnizate
   * și verifică faptul că nicio conversie nu ascunde date invalide din amonte.
   */
  if (!Array.isArray(events)) {
    throw new TypeError('events trebuie să fie un tablou');
  }

  return events.reduce(
    (summary, event) => ({
      activeCount: summary.activeCount + (event.active ? 1 : 0),
      totalDurationMs: summary.totalDurationMs + event.durationMs,
    }),
    { activeCount: 0, totalDurationMs: 0 },
  );
}
