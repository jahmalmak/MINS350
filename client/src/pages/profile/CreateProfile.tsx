import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../../lib/api';
import { useSession } from '../../lib/session';
import { Page } from '../../components/Layout';
import { FormMessage } from '../../components/Field';
import { ProfileForm } from './ProfileForm';

export default function CreateProfile() {
  const { signIn } = useSession();
  const navigate = useNavigate();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  return (
    <Page title="Create Profile" section="Profile" back>
      <p className="lead">Tell us a little about yourself. You'll pick your interests next.</p>
      {error && <FormMessage kind="error">{error}</FormMessage>}
      <ProfileForm
        initial={{ name: '', email: '', role: 'student' }}
        submitLabel="Create Profile"
        busy={busy}
        onSubmit={async (v) => {
          setBusy(true);
          setError(null);
          try {
            const user = await api.createUser(v);
            signIn(user.user_id);
            navigate('/profile/interests?onboarding=1');
          } catch (e) {
            const msg = (e as Error).message;
            setError(msg === 'Duplicate record' ? 'An account with this email already exists.' : msg);
          } finally {
            setBusy(false);
          }
        }}
      />
    </Page>
  );
}
