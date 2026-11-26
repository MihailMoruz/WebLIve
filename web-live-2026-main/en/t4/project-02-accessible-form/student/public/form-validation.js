const ALLOWED_TRACKS = new Set(['frontend', 'backend', 'fullstack']);

export function validateEnrollment(input) {
  const name = typeof input?.name === 'string' ? input.name.trim() : '';
  const email = typeof input?.email === 'string' ? input.email.trim() : '';
  const track = typeof input?.track === 'string' ? input.track.trim() : '';
  const terms = Boolean(input?.terms);

  const errors = {};
  if (!name) {
    errors.name = 'Enter your name';
  }
  if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    errors.email = 'Enter a valid email address';
  }
  if (!ALLOWED_TRACKS.has(track)) {
    errors.track = 'Choose a learning track';
  }
  if (!terms) {
    errors.terms = 'Accept the lab rules';
  }

  return {
    values: { name, email, track, terms },
    errors,
  };
}

export function handleSubmission(input, ui) {
  const { values, errors } = validateEnrollment(input);
  ui.setErrors(errors);

  if (Object.keys(errors).length > 0) {
    ui.focusSummary();
    return { ok: false, errors };
  }

  ui.submit(values);
  return { ok: true, values };
}
