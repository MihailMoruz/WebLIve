export function compileRule(definition) {
  /*
   * TODO: validează un arbore declarativ de reguli și compilează-l într-un
   * predicat reutilizabil, conform `spec.md`.
   *
   * Înainte să editezi, rulează verificările țintite și desenează arborele
   * furnizat. Cere IA—fără să autorizezi schimbări—să identifice fiecare tip de
   * regulă, contractul strict al operatorilor, cazul de
   * bază sau compus recursiv și ce capturează fiecare închidere. Verifică
   * explicația față de teste.
   *
   * Apoi permite schimbări doar în acest fișier. Respinge propunerile care
   * evaluează cod dinamic, convertesc valori,
   * recompilează fiii la fiecare înregistrare, modifică intrarea sau testele.
   * Examinează diferența și rulează verificările tipurilor
   * stricte, compunerii și scurtcircuitării înainte să accepți predicatul.
   */
  if (!definition || typeof definition !== 'object' || Array.isArray(definition)) {
    throw new TypeError('Definiția regulii trebuie să fie un obiect');
  }

  const kinds = ['all', 'any', 'not'].filter((key) => Object.hasOwn(definition, key));
  const hasLeaf = Object.hasOwn(definition, 'field') || Object.hasOwn(definition, 'operator');

  if (kinds.length + (hasLeaf ? 1 : 0) !== 1) {
    throw new TypeError('Definiția regulii este ambiguă sau incompletă');
  }

  if (Object.hasOwn(definition, 'all')) {
    if (!Array.isArray(definition.all) || definition.all.length === 0) {
      throw new TypeError('Regula "all" necesită un tablou nevid');
    }
    const predicates = definition.all.map(compileRule);
    return (record) => predicates.every((predicate) => predicate(record));
  }

  if (Object.hasOwn(definition, 'any')) {
    if (!Array.isArray(definition.any) || definition.any.length === 0) {
      throw new TypeError('Regula "any" necesită un tablou nevid');
    }
    const predicates = definition.any.map(compileRule);
    return (record) => predicates.some((predicate) => predicate(record));
  }

  if (Object.hasOwn(definition, 'not')) {
    const predicate = compileRule(definition.not);
    return (record) => !predicate(record);
  }

  const { field, operator, value } = definition;
  if (typeof field !== 'string' || field.length === 0 || !Object.hasOwn(definition, 'value')) {
    throw new TypeError('Regula-frunză necesită field, operator și value');
  }

  if (operator === 'equals') {
    return (record) => record?.[field] === value;
  }
  if (operator === 'atLeast') {
    if (typeof value !== 'number' || Number.isNaN(value)) {
      throw new TypeError('Operatorul "atLeast" necesită o valoare numerică');
    }
    return (record) => typeof record?.[field] === 'number' && !Number.isNaN(record[field]) && record[field] >= value;
  }
  if (operator === 'includes') {
    return (record) => Array.isArray(record?.[field]) && record[field].includes(value);
  }

  throw new TypeError(`Operator necunoscut: ${operator}`);
}

export function evaluateRecords(records, definition) {
  /*
   * TODO: validează colecția de înregistrări, compilează definiția o singură
   * dată și partiționează identificatorii în ordinea originală, fără mutație.
   *
   * Cere IA să urmărească momentul compilării și cum ajunge o înregistrare în
   * exact o partiție înainte să editeze. Apoi caută în diferență compilări
   * repetate, conversii ascunse, intrări reordonate sau domeniu extins; rulează
   * întreaga suită și explică singur arborele de predicate rezultat.
   */
  if (!Array.isArray(records)) {
    throw new TypeError('records trebuie să fie un tablou');
  }

  const predicate = compileRule(definition);
  const matchedIds = [];
  const rejectedIds = [];

  for (const record of records) {
    if (predicate(record)) {
      matchedIds.push(record.id);
    } else {
      rejectedIds.push(record.id);
    }
  }

  return { matchedIds, rejectedIds };
}
