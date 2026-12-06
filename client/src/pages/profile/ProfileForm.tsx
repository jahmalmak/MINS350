import { useState, type FormEvent } from 'react';
import { EMAIL_RE } from '../../lib/format';
import { Field } from '../../components/Field';

export interface ProfileValues {
  name: string;
  email: string;
  role: 'student' | 'organizer';
}

export function ProfileForm({ initial, submitLabel, busy, onSubmit, showRole = true }: {
  initial: ProfileValues;
  showRole?: boolean;
  submitLabel: string;
  busy: boolean;
  onSubmit: (v: ProfileValues) => void;
}) {
  const [v, setV] = useState(initial);
  const [errors, setErrors] = useState<Partial<Record<keyof ProfileValues, string>>>({});

  const submit = (e: FormEvent) => {
    e.preventDefault();
    const found: typeof errors = {};
    if (!v.name.trim()) found.name = 'Name is required.';
    else if (v.name.trim().length < 2) found.name = 'Name must be at least 2 characters.';
    if (!v.email.trim()) found.email = 'Email is required.';
    else if (!EMAIL_RE.test(v.email.trim())) found.email = 'Enter a valid email address, like name@school.edu.';
    setErrors(found);
    if (!Object.keys(found).length) onSubmit({ ...v, name: v.name.trim(), email: v.email.trim() });
  };

  return (
    <form className="form" onSubmit={submit} noValidate>
      <Field label="Full name *" id="name" error={errors.name}>
        <input id="name" value={v.name} maxLength={120} aria-invalid={!!errors.name}
          aria-describedby={errors.name ? 'name-error' : undefined}
          onChange={(e) => setV({ ...v, name: e.target.value })} />
      </Field>
      <Field label="School email *" id="email" error={errors.email}>
        <input id="email" type="email" value={v.email} aria-invalid={!!errors.email}
          aria-describedby={errors.email ? 'email-error' : undefined}
          onChange={(e) => setV({ ...v, email: e.target.value })} />
      </Field>
      {showRole && <fieldset className="field">
        <legend>I am a…</legend>
        {(['student', 'organizer'] as const).map((r) => (
          <label key={r} className="radio">
            <input type="radio" name="role" value={r} checked={v.role === r} onChange={() => setV({ ...v, role: r })} />
            {r === 'student' ? 'Student' : 'Student organizer (I post events)'}
          </label>
        ))}
      </fieldset>}
      <button className="btn primary block" type="submit" disabled={busy}>{busy ? 'Saving…' : submitLabel}</button>
    </form>
  );
}
