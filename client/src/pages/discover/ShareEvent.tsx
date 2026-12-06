import { useState, type FormEvent } from 'react';
import { useParams } from 'react-router-dom';
import { api } from '../../lib/api';
import { useAsync } from '../../lib/useAsync';
import { EMAIL_RE, fmtRange } from '../../lib/format';
import { Page } from '../../components/Layout';
import { Async } from '../../components/States';
import { Field, FormMessage } from '../../components/Field';

// Sharing reuses the existing event; nothing new is stored (Specification 2 business rule).
export default function ShareEvent() {
  const { eventId = '' } = useParams();
  const event = useAsync(() => api.event(eventId), [eventId]);
  const [email, setEmail] = useState('');
  const [note, setNote] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState<string | null>(null);
  const link = `${window.location.origin}/events/${eventId}`;

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(link);
      setDone('Link copied to clipboard.');
    } catch {
      setDone(`Copy this link: ${link}`);
    }
  };

  return (
    <Page title="Share Event" section="Discover" back>
      <Async state={event}>
        {(e) => {
          const text = `${e.event_name} — ${fmtRange(e.start_time, e.end_time)} at ${e.location_name}. ${link}`;
          const submit = (ev: FormEvent) => {
            ev.preventDefault();
            if (!EMAIL_RE.test(email.trim())) return setError("Enter your friend's email address.");
            setError(null);
            const body = `${note.trim() ? `${note.trim()}\n\n` : ''}${text}`;
            window.location.href = `mailto:${encodeURIComponent(email.trim())}?subject=${encodeURIComponent(`Join me: ${e.event_name}`)}&body=${encodeURIComponent(body)}`;
            setDone(`Opening your email app to send to ${email.trim()}.`);
          };
          return (
            <>
              <div className="card">
                <h3>{e.event_name}</h3>
                <p className="muted small">{fmtRange(e.start_time, e.end_time)} · {e.location_name}</p>
              </div>
              {done && <FormMessage kind="success">{done}</FormMessage>}
              <div className="action-grid">
                <button className="btn secondary" onClick={copy}>Copy link</button>
                <a className="btn secondary" href={`sms:?&body=${encodeURIComponent(text)}`}>Text message</a>
                {typeof navigator.share === 'function' && (
                  <button className="btn secondary" onClick={() => navigator.share({ title: e.event_name, text, url: link }).catch(() => undefined)}>
                    More options
                  </button>
                )}
              </div>
              <h2>Send by email</h2>
              <form className="form" onSubmit={submit} noValidate>
                <Field label="Friend's email *" id="share-email" error={error ?? undefined}>
                  <input id="share-email" type="email" value={email} onChange={(ev) => setEmail(ev.target.value)} aria-invalid={!!error} />
                </Field>
                <Field label="Personal note" id="share-note" hint="Optional">
                  <textarea id="share-note" rows={3} maxLength={300} value={note} onChange={(ev) => setNote(ev.target.value)} />
                </Field>
                <button className="btn primary block" type="submit">Share by email</button>
              </form>
            </>
          );
        }}
      </Async>
    </Page>
  );
}
