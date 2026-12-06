import { useNavigate } from 'react-router-dom';
import { Page } from '../../components/Layout';
import { EventForm } from '../../components/EventForm';
import { loadDraft, saveDraft } from './draft';

export default function CreateEvent() {
  const navigate = useNavigate();
  return (
    <Page title="Create Event" section="Manage Events" back>
      <p className="lead">Fields marked * are required. You'll preview the event before posting.</p>
      <EventForm
        initial={loadDraft() ?? undefined}
        submitLabel="Preview event"
        requireFuture
        onSubmit={(input) => { saveDraft(input); navigate('/manage/post'); }}
      />
    </Page>
  );
}
