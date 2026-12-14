import { buildIcs, type IcsEvent } from '../engine/ics';
import { store } from '../state/store';
import { download } from './components/ui';

export function downloadIcs(name: string, events: IcsEvent[]) {
  download(name, buildIcs(events, store.now()), 'text/calendar');
}
export const reminderTime = () => store.settings.reminderTime ?? '20:00';
