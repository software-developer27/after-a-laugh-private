import { store, useStore } from '../../state/store';
import { t } from '../../data/strings';
import { put, del } from '../../engine/changes';
import { uid } from '../../engine/time';
import { AutoText } from './ui';

/** My own note on any card, saved automatically. */
export function NoteField({ targetId, label }: { targetId: string; label?: string }) {
  const s = useStore();
  const note = s.data.notes.find((n) => n.targetId === targetId);
  const save = (text: string) => {
    const cur = store.data.notes.find((n) => n.targetId === targetId);
    if (!text.trim()) { if (cur) store.apply([del('notes', cur.id)]); return; }
    store.apply([put('notes', { id: cur?.id ?? uid('n'), targetId, text, updatedAt: store.now().toISOString() })]);
  };
  return <AutoText id={`note-${targetId}`} label={label ?? t('card.notes')} value={note?.text ?? ''} onSave={save} />;
}
