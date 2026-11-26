import React, { useState } from "react";
import { Link, Navigate, Route, Routes, useNavigate, useParams } from "react-router-dom";

function MissingNote() {
  return (
    <main>
      <h1>Notița nu a fost găsită</h1>
      <p>Notița solicitată nu există.</p>
      <Link to="/notes">Înapoi la notițe</Link>
    </main>
  );
}

function NotesList({ store }) {
  const notes = store.list();
  return (
    <main>
      <h1>Notițe</h1>
      <Link to="/notes/new">Notiță nouă</Link>
      {notes.length === 0 ? (
        <p>Nu există notițe încă.</p>
      ) : (
        <ul>
          {notes.map((note) => (
            <li key={note.id}><Link to={`/notes/${encodeURIComponent(note.id)}`}>{note.title}</Link></li>
          ))}
        </ul>
      )}
    </main>
  );
}

function NoteDetail({ store }) {
  const { noteId } = useParams();
  const note = store.get(noteId);
  if (!note) return <MissingNote />;
  return (
    <main>
      <h1>{note.title}</h1>
      <p>{note.body}</p>
      <nav>
        <Link to={`/notes/${encodeURIComponent(note.id)}/edit`}>Editează notița</Link>{" "}
        <Link to="/notes">Înapoi la notițe</Link>
      </nav>
    </main>
  );
}

function NoteForm({ store, initialNote }) {
  const navigate = useNavigate();
  const [title, setTitle] = useState(initialNote?.title ?? "");
  const [body, setBody] = useState(initialNote?.body ?? "");
  const [error, setError] = useState("");
  const editing = Boolean(initialNote);

  function handleSubmit(event) {
    event.preventDefault();
    const cleanTitle = title.trim();
    const cleanBody = body.trim();
    if (!cleanTitle) {
      setError("Titlul este obligatoriu");
      return;
    }
    setError("");
    const saved = editing
      ? store.update(initialNote.id, { title: cleanTitle, body: cleanBody })
      : store.create({ title: cleanTitle, body: cleanBody });
    if (saved) navigate(`/notes/${encodeURIComponent(saved.id)}`, { replace: true });
  }

  return (
    <main>
      <h1>{editing ? "Editează notița" : "Notiță nouă"}</h1>
      <form onSubmit={handleSubmit} noValidate>
        <label htmlFor="note-title">Titlu</label>
        <input id="note-title" name="title" value={title} onChange={(event) => setTitle(event.target.value)} aria-invalid={Boolean(error)} aria-describedby={error ? "title-error" : undefined} />
        <label htmlFor="note-body">Conținut</label>
        <textarea id="note-body" name="body" value={body} onChange={(event) => setBody(event.target.value)} />
        {error && <p id="title-error" role="alert">{error}</p>}
        <div>
          <button type="submit">Salvează notița</button>{" "}
          <Link to={editing ? `/notes/${encodeURIComponent(initialNote.id)}` : "/notes"}>Anulează</Link>
        </div>
      </form>
    </main>
  );
}

function CreateNote({ store }) {
  return <NoteForm store={store} />;
}

function EditNote({ store }) {
  const { noteId } = useParams();
  const note = store.get(noteId);
  if (!note) return <MissingNote />;
  return <NoteForm key={note.id} store={store} initialNote={note} />;
}

function NotFound() {
  return (
    <main>
      <h1>Pagina nu a fost găsită</h1>
      <Link to="/notes">Înapoi la notițe</Link>
    </main>
  );
}

export default function NotesApp({ store }) {
  return (
    <Routes>
      <Route path="/" element={<Navigate to="/notes" replace />} />
      <Route path="/notes" element={<NotesList store={store} />} />
      <Route path="/notes/new" element={<CreateNote store={store} />} />
      <Route path="/notes/:noteId" element={<NoteDetail store={store} />} />
      <Route path="/notes/:noteId/edit" element={<EditNote store={store} />} />
      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}
