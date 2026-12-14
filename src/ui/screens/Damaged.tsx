import { store, useStore } from '../../state/store';
import { t } from '../../data/strings';
import { Button, Page, download } from '../components/ui';

export function DamagedScreen() {
  const s = useStore();
  return (
    <Page title={t('damaged.title')} back={false}>
      <p>{t('damaged.body')}</p>
      <Button kind="primary" onClick={() => download(`after-the-laugh-raw_${s.today()}.json`, JSON.stringify({ raw: s.damagedRaw, settings: s.settings }, null, 1), 'application/json')}>{t('damaged.download')}</Button>
      <Button onClick={() => void store.resetAll()}>{t('damaged.reset')}</Button>
    </Page>
  );
}
