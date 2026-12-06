import { useEffect, useState, type FormEvent } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { api } from '../../lib/api';
import { useSession } from '../../lib/session';
import { useAsync } from '../../lib/useAsync';
import { Page } from '../../components/Layout';
import { Async } from '../../components/States';
import { FormMessage } from '../../components/Field';

export default function SelectInterests() {
  const { user, refresh } = useSession();
  const navigate = useNavigate();
  const onboarding = useSearchParams()[0].get('onboarding') === '1';
  const categories = useAsync(() => api.categories(), []);
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [msg, setMsg] = useState<{ kind: 'success' | 'error'; text: string } | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (user) setSelected(new Set(user.interests.map((i) => i.category.category_id)));
  }, [user]);

  const toggle = (id: string) => {
    const next = new Set(selected);
    if (next.has(id)) next.delete(id); else next.add(id);
    setSelected(next);
    setMsg(null);
  };

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (!user) return;
    if (selected.size === 0) return setMsg({ kind: 'error', text: 'Pick at least one interest.' });
    setBusy(true);
    try {
      await api.setInterests(user.user_id, [...selected]);
      await refresh();
      if (onboarding) navigate('/');
      else setMsg({ kind: 'success', text: 'Interests saved. Discover will show these first.' });
    } catch (err) {
      setMsg({ kind: 'error', text: (err as Error).message });
    } finally {
      setBusy(false);
    }
  };

  return (
    <Page title="Select Interests" section="Profile" back={!onboarding}>
      <p className="lead">Choose the kinds of events you want to see first.</p>
      <Async state={categories}>
        {(cats) => (
          <form className="form" onSubmit={submit} noValidate>
            <div className="interest-grid">
              {cats.map((c) => (
                <label key={c.category_id} className={`interest${selected.has(c.category_id) ? ' on' : ''}`}>
                  <input type="checkbox" checked={selected.has(c.category_id)} onChange={() => toggle(c.category_id)} />
                  <strong>{c.category_name}</strong>
                  <span className="muted small">{c.description}</span>
                </label>
              ))}
            </div>
            {msg && <FormMessage kind={msg.kind}>{msg.text}</FormMessage>}
            <button className="btn primary block" disabled={busy}>
              {busy ? 'Saving…' : onboarding ? 'Continue to Discover' : `Save interests (${selected.size})`}
            </button>
          </form>
        )}
      </Async>
    </Page>
  );
}
