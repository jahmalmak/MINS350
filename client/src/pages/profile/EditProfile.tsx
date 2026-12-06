import { useState } from 'react';
import { api } from '../../lib/api';
import { useSession } from '../../lib/session';
import { Page } from '../../components/Layout';
import { Loading } from '../../components/States';
import { FormMessage } from '../../components/Field';
import { ProfileForm } from './ProfileForm';

export default function EditProfile() {
  const { user, refresh } = useSession();
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<{ kind: 'success' | 'error'; text: string } | null>(null);
  if (!user) return <Loading />;

  return (
    <Page title="Edit Profile" section="Profile" back>
      {msg && <FormMessage kind={msg.kind}>{msg.text}</FormMessage>}
      <ProfileForm
        initial={{ name: user.name, email: user.email, role: user.role === 'organizer' ? 'organizer' : 'student' }}
        submitLabel="Save changes"
        showRole={user.role !== 'admin'}
        busy={busy}
        onSubmit={async (v) => {
          setBusy(true);
          try {
            await api.updateUser(user.user_id, user.role === 'admin' ? { name: v.name, email: v.email } : v);
            await refresh();
            setMsg({ kind: 'success', text: 'Profile saved.' });
          } catch (e) {
            const m = (e as Error).message;
            setMsg({ kind: 'error', text: m === 'Duplicate record' ? 'Another account already uses this email.' : m });
          } finally {
            setBusy(false);
          }
        }}
      />
    </Page>
  );
}
