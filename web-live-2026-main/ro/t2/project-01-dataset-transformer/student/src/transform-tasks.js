export function transformTasks(tasks, options = {}) {
  /*
   * TODO: construiește transformarea defensivă descrisă în `spec.md`.
   *
   * Înainte să ceri IA să editeze:
   * 1. Rulează separat verificările de bază, obiectiv și regresie.
   * 2. Examinează eșantionul din memorie, locul apelului din aplicație și eșecurile țintite.
   * 3. Cere IA un tabel, fără editări, cu tipurile acceptate, proprietățile
   *    proprii cerute, formele etapelor, riscurile de mutație și dovezile finalizării.
   * 4. Verifică singur tabelul față de specificație și teste.
   *
   * Limitează cererea de implementare la acest fișier. Trebuie să transforme
   * tabloul de sarcini furnizat în înregistrări proiectate noi, să păstreze
   * intrările apelantului, să ordoneze determinist și să derive sumarul din etapa
   * corectă. Nu permite schimbarea aplicației, testelor
   * sau dependențelor.
   *
   * După propunerea IA, examinează fiecare diferență pentru aliasuri superficiale,
   * sortare în loc, ordonare incorectă și editări
   * în afara domeniului. Rulează toate verificările, compară manual ieșirea aplicației
   * și explică fiecare etapă înainte să accepți rezultatul.
   */
  if (!Array.isArray(tasks)) {
    throw new TypeError('tasks trebuie să fie un tablou');
  }

  const { owner = null, minimumEstimate = 0 } = options ?? {};

  const projected = tasks
    .filter(
      (task) =>
        task.status === 'open' &&
        task.estimate >= minimumEstimate &&
        (owner === null || task.owner === owner),
    )
    .map((task) => ({
      id: task.id,
      title: String(task.title).trim(),
      owner: task.owner,
      estimate: task.estimate,
    }));

  const sorted = [...projected].sort((a, b) => a.estimate - b.estimate || a.id.localeCompare(b.id));

  const totalEstimate = sorted.reduce((sum, task) => sum + task.estimate, 0);
  const owners = [...new Set(sorted.map((task) => task.owner))].sort((a, b) => a.localeCompare(b));

  return {
    tasks: sorted,
    count: sorted.length,
    totalEstimate,
    owners,
  };
}
