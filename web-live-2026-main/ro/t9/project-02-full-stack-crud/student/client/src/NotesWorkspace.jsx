import React, { useEffect, useRef, useState } from "react";

export default function NotesWorkspace({ api }) {
  const [notes, setNotes] = useState([]);
  const [selectedId, setSelectedId] = useState(null);
  const [mode, setMode] = useState("new");
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [loading, setLoading] = useState(true);
  const [loadingError, setLoadingError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState("");
  const [validationError, setValidationError] = useState("");
  const [notice, setNotice] = useState("");
  const selectedIdRef = useRef(null);
  const requestRef = useRef(0);
  const controllerRef = useRef(null);
  const aliveRef = useRef(false);

  async function refreshNotes() {
    const requestId = ++requestRef.current;
    controllerRef.current?.abort();
    const controller = new AbortController();
    controllerRef.current = controller;
    setLoading(true);
    setLoadingError("");
    try {
      const result = await api.list({ signal: controller.signal });
      if (!aliveRef.current || requestId !== requestRef.current) return;
      const nextNotes = Array.isArray(result) ? result : [];
      setNotes(nextNotes);
      const currentId = selectedIdRef.current;
      if (currentId && !nextNotes.some((note) => note.id === currentId)) {
        selectedIdRef.current = null;
        setSelectedId(null);
        setMode("new");
        setTitle("");
        setBody("");
      }
    } catch (error) {
      if (!aliveRef.current || requestId !== requestRef.current || controller.signal.aborted || error?.name === "AbortError") return;
      setLoadingError("Notițele nu au putut fi încărcate");
    } finally {
      if (aliveRef.current && requestId === requestRef.current) setLoading(false);
    }
  }

  useEffect(() => {
    aliveRef.current = true;
    refreshNotes();
    return () => {
      aliveRef.current = false;
      requestRef.current += 1;
      controllerRef.current?.abort();
    };
  }, [api]);

  function startNewNote() {
    selectedIdRef.current = null;
    setSelectedId(null);
    setMode("new");
    setTitle("");
    setBody("");
    setValidationError("");
    setSubmitError("");
    setNotice("");
  }

  function selectNote(note) {
    selectedIdRef.current = note.id;
    setSelectedId(note.id);
    setMode("edit");
    setTitle(note.title);
    setBody(note.body);
    setValidationError("");
    setSubmitError("");
    setNotice("");
  }

  async function handleSubmit(event) {
    event.preventDefault();
    const cleanTitle = title.trim();
    const cleanBody = body.trim();
    if (!cleanTitle) {
      setValidationError("Titlul este obligatoriu");
      setSubmitError("");
      setNotice("");
      return;
    }

    setValidationError("");
    setSubmitError("");
    setNotice("");
    setSubmitting(true);
    try {
      const saved = mode === "edit" && selectedId
        ? await api.update(selectedId, { title: cleanTitle, body: cleanBody })
        : await api.create({ title: cleanTitle, body: cleanBody });
      if (!aliveRef.current) return;
      setNotes((current) => {
        const exists = current.some((note) => note.id === saved.id);
        return exists
          ? current.map((note) => note.id === saved.id ? saved : note)
          : [...current, saved];
      });
      selectedIdRef.current = saved.id;
      setSelectedId(saved.id);
      setMode("edit");
      setTitle(saved.title);
      setBody(saved.body);
      setNotice("Notița a fost salvată");
    } catch {
      if (aliveRef.current) setSubmitError("Notița nu a putut fi salvată");
    } finally {
      if (aliveRef.current) setSubmitting(false);
    }
  }

  async function handleDelete() {
    if (!selectedId) return;
    setSubmitting(true);
    setSubmitError("");
    setValidationError("");
    setNotice("");
    try {
      await api.remove(selectedId);
      if (!aliveRef.current) return;
      setNotes((current) => current.filter((note) => note.id !== selectedId));
      selectedIdRef.current = null;
      setSelectedId(null);
      setMode("new");
      setTitle("");
      setBody("");
      setNotice("Notița a fost ștearsă");
    } catch {
      if (aliveRef.current) setSubmitError("Notița nu a putut fi ștearsă");
    } finally {
      if (aliveRef.current) setSubmitting(false);
    }
  }

  return (
    <main>
      <h1>Notițe full-stack</h1>
      <div className="workspace">
        <section aria-label="Lista notițelor">
          <div>
            <button type="button" onClick={startNewNote} disabled={submitting}>Notiță nouă</button>{" "}
            <button type="button" onClick={refreshNotes}>Reîmprospătează notițele</button>
          </div>
          {loading && <p role="status">Se încarcă notițele</p>}
          {loadingError && <p role="alert">{loadingError}</p>}
          {!loading && !loadingError && notes.length === 0 && <p role="status">Nu există notițe</p>}
          {notes.length > 0 && (
            <ul>
              {notes.map((note) => (
                <li key={note.id}>
                  <button type="button" aria-pressed={selectedId === note.id} onClick={() => selectNote(note)} disabled={submitting}>{note.title}</button>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section aria-label="Formular notiță">
          <h2>{mode === "edit" ? "Editează notița" : "Notiță nouă"}</h2>
          <form onSubmit={handleSubmit} noValidate>
            <label htmlFor="note-title">Titlu</label>
            <input id="note-title" name="title" value={title} onChange={(event) => setTitle(event.target.value)} disabled={submitting} aria-invalid={Boolean(validationError)} aria-describedby={validationError ? "note-title-error" : undefined} />
            <label htmlFor="note-body">Conținut</label>
            <textarea id="note-body" name="body" value={body} onChange={(event) => setBody(event.target.value)} disabled={submitting} />
            {validationError && <p id="note-title-error" role="alert">{validationError}</p>}
            {submitError && <p role="alert">{submitError}</p>}
            {notice && <p role="status">{notice}</p>}
            <div>
              <button type="submit" disabled={submitting}>{submitting ? "Se trimite..." : "Salvează notița"}</button>{" "}
              {mode === "edit" && <button type="button" onClick={handleDelete} disabled={submitting}>Șterge notița</button>}
            </div>
            {submitting && <p role="status">Se trimite notița</p>}
          </form>
        </section>
      </div>
    </main>
  );
}
