import { fireEvent, render, screen, within } from '@testing-library/react-native';
import { Linking } from 'react-native';
import SettingsScreen from './SettingsScreen';
import { PRIVACY_POLICY_URL } from '../lib/legal';
import { DEFAULT_CONSENT } from '../lib/consent';
import { createTranslator } from '../lib/i18n';

const tr = createTranslator('en');

function renderSettings(overrides = {}) {
  const handlers = {
    consent: DEFAULT_CONSENT,
    onToggleConsent: jest.fn(),
    onSelectLocale: jest.fn(),
    onExportData: jest.fn(),
    onDone: jest.fn(),
    ...overrides,
  };
  return handlers;
}

describe('SettingsScreen', () => {
  it('renders the settings surface with consent controls (invariant #6)', async () => {
    await render(<SettingsScreen {...renderSettings()} />);
    expect(screen.getByText(tr('settings.title'))).toBeTruthy();
    expect(screen.getByText(tr('consent.location'))).toBeTruthy();
  });

  it('exposes data export (GDPR access, reachable any time)', async () => {
    const h = renderSettings();
    await render(<SettingsScreen {...h} />);
    fireEvent.press(screen.getByText(tr('settings.exportData')));
    expect(h.onExportData).toHaveBeenCalledTimes(1);
  });

  it('lets the user rate Nearby on Google Play, where the app offers it (T-399)', async () => {
    await render(<SettingsScreen {...renderSettings()} />);
    expect(screen.queryByText(tr('rate.entry'))).toBeNull();
    const onRateApp = jest.fn();
    await render(<SettingsScreen {...renderSettings()} onRateApp={onRateApp} />);
    fireEvent.press(screen.getByText(tr('rate.entry')));
    expect(onRateApp).toHaveBeenCalledTimes(1);
  });

  it('credits the Species Observation System and says SLU does not back the app (T-403)', async () => {
    await render(<SettingsScreen {...renderSettings()} />);
    const credit = screen.getByText(tr('attribution.sos'));
    expect(credit).toBeTruthy();
    expect(tr('attribution.sos')).toContain('Species Observation System / SLU Artdatabanken');
    expect(tr('attribution.sos')).toContain('does not support');
  });

  it('offers the access code entry only with a backend to check it (T-237)', async () => {
    await render(<SettingsScreen {...renderSettings()} />);
    expect(screen.queryByText(tr('settings.accessCode'))).toBeNull();
    const onOpenAccessCode = jest.fn();
    await render(<SettingsScreen {...renderSettings()} onOpenAccessCode={onOpenAccessCode} />);
    fireEvent.press(screen.getByText(tr('settings.accessCode')));
    expect(onOpenAccessCode).toHaveBeenCalledTimes(1);
  });

  it('opens the published privacy policy (T-228)', async () => {
    const openURL = jest.spyOn(Linking, 'openURL').mockResolvedValue(true);
    await render(<SettingsScreen {...renderSettings()} />);
    fireEvent.press(screen.getByText(tr('settings.privacyPolicy')));
    expect(openURL).toHaveBeenCalledWith('https://nytta-ai.se/nearby/privacy/');
    expect(PRIVACY_POLICY_URL).toBe('https://nytta-ai.se/nearby/privacy/');
  });
});

// ── Mother-tongue dual display (T-151 · F13.3) ───────────────────────────────
describe('SettingsScreen — second language', () => {
  it('is off by default and shows the discoverability info box instead of a picker', async () => {
    await render(<SettingsScreen {...renderSettings()} />);
    expect(screen.getByText(tr('dual.toggle'))).toBeTruthy();
    // While off: the user is *told* the option exists, but no picker and no pressure.
    expect(screen.getByText(tr('dual.hint'))).toBeTruthy();
    expect(screen.queryByText(tr('dual.choose'))).toBeNull();
    // No second-language picker rows at all (the primary language switcher is separate).
    expect(screen.queryByTestId('dual-locale-sv')).toBeNull();
  });

  it('turns the feature on through the toggle', async () => {
    const onToggleDualLanguage = jest.fn();
    await render(<SettingsScreen {...renderSettings({ onToggleDualLanguage })} />);
    fireEvent(screen.getAllByRole('switch').at(-1)!, 'valueChange', true);
    expect(onToggleDualLanguage).toHaveBeenCalledWith(true);
  });

  it('shows the language picker once enabled, in each language own script', async () => {
    await render(
      <SettingsScreen
        {...renderSettings({ dualLanguage: { enabled: true, secondaryLocale: null } })}
      />,
    );
    expect(screen.getByText(tr('dual.choose'))).toBeTruthy();
    // Endonym, not the English exonym.
    expect(within(screen.getByTestId('dual-locale-sv')).getByText('Svenska')).toBeTruthy();
    expect(screen.queryByText('Swedish')).toBeNull();
    // The info box is replaced by the picker — it has done its job.
    expect(screen.queryByText(tr('dual.hint'))).toBeNull();
  });

  it('never offers the language the app is already in', async () => {
    await render(
      <SettingsScreen
        {...renderSettings({ locale: 'sv', dualLanguage: { enabled: true, secondaryLocale: null } })}
      />,
    );
    // App is in Swedish, so Swedish is not a second-language option; English is.
    expect(screen.queryByTestId('dual-locale-sv')).toBeNull();
    expect(screen.getByTestId('dual-locale-en')).toBeTruthy();
  });

  it('reports the chosen language', async () => {
    const onSelectSecondaryLocale = jest.fn();
    await render(
      <SettingsScreen
        {...renderSettings({
          dualLanguage: { enabled: true, secondaryLocale: null },
          onSelectSecondaryLocale,
        })}
      />,
    );
    fireEvent.press(screen.getByTestId('dual-locale-sv'));
    expect(onSelectSecondaryLocale).toHaveBeenCalledWith('sv');
  });

  it('flags machine-translated languages up front, before the user picks one', async () => {
    await render(
      <SettingsScreen
        {...renderSettings({ dualLanguage: { enabled: true, secondaryLocale: 'sv' } })}
      />,
    );
    // Honesty (T-152): the quality caveat is visible at choice time, not only on the card.
    expect(screen.getAllByText(tr('dual.machineTranslated')).length).toBeGreaterThan(0);
    expect(screen.getByText(tr('dual.machineTranslatedHint'))).toBeTruthy();
  });
});

// T-331 · review I-25.
describe('SettingsScreen easy catching', () => {
  it('shows the switch with its promise, and reports a change', async () => {
    const onToggleEasyCatching = jest.fn();
    await render(<SettingsScreen {...renderSettings({ easyCatching: false, onToggleEasyCatching })} />);
    expect(screen.getByText(tr('easy.note'))).toBeTruthy();
    await fireEvent(screen.getByTestId('easy-catching'), 'valueChange', true);
    expect(onToggleEasyCatching).toHaveBeenCalledWith(true);
  });

  it('is absent where the app does not offer it', async () => {
    await render(<SettingsScreen {...renderSettings()} />);
    expect(screen.queryByText(tr('easy.toggle'))).toBeNull();
  });
});

// T-342 · review F-03: the choices sit under the consent switch, which stays the master.
describe('SettingsScreen notification choices', () => {
  const { DEFAULT_NOTIF_PREFS } = jest.requireActual('../lib/notifPrefs');

  it('shows them while notifications are on', async () => {
    const onChangeNotifPrefs = jest.fn();
    await render(
      <SettingsScreen
        {...renderSettings({ consent: { ...DEFAULT_CONSENT, notifications: true }, notifPrefs: DEFAULT_NOTIF_PREFS, onChangeNotifPrefs })}
      />,
    );
    await fireEvent.press(screen.getByText(tr('notif.frequency.weekly')));
    expect(onChangeNotifPrefs).toHaveBeenCalledWith({ ...DEFAULT_NOTIF_PREFS, frequency: 'weekly' });
  });

  it('hides them while notifications are off', async () => {
    await render(
      <SettingsScreen {...renderSettings({ notifPrefs: DEFAULT_NOTIF_PREFS, onChangeNotifPrefs: jest.fn() })} />,
    );
    expect(screen.queryByTestId('notif-choices')).toBeNull();
  });
});

// T-281 · review B-53: the restricted path withholds analytics, push, email and purchases.
describe('SettingsScreen for an under-13', () => {
  const all = {
    onLinkEmail: jest.fn(),
    onSignIn: jest.fn(),
    onOpenStore: jest.fn(),
    onOpenFamily: jest.fn(),
  };

  it('offers analytics, notifications, email and the Store to everyone else', async () => {
    await render(<SettingsScreen {...renderSettings()} {...all} />);
    expect(screen.getByText(tr('consent.analytics'))).toBeTruthy();
    expect(screen.getByText(tr('consent.notifications'))).toBeTruthy();
    expect(screen.getByText(tr('settings.linkEmail'))).toBeTruthy();
    expect(screen.getByText(tr('signin.entry'))).toBeTruthy();
    expect(screen.getByText(tr('settings.store'))).toBeTruthy();
    expect(screen.queryByText(tr('consent.restricted'))).toBeNull();
  });

  it('withholds all four and says so, keeping location', async () => {
    await render(<SettingsScreen {...renderSettings()} {...all} restricted />);
    expect(screen.queryByText(tr('consent.analytics'))).toBeNull();
    expect(screen.queryByText(tr('consent.notifications'))).toBeNull();
    expect(screen.queryByText(tr('settings.linkEmail'))).toBeNull();
    expect(screen.queryByText(tr('signin.entry'))).toBeNull();
    expect(screen.queryByText(tr('settings.store'))).toBeNull();
    expect(screen.getByText(tr('consent.location'))).toBeTruthy();
    expect(screen.getByText(tr('consent.restricted'))).toBeTruthy();
  });
});

// T-390: one "Show me" choice for the whole app, shown whether or not notifications are on.
describe('SettingsScreen "Show me"', () => {
  it('shows every group on by default, and reports a change', async () => {
    const onChangeInterests = jest.fn();
    await render(<SettingsScreen {...renderSettings()} interests={null} onChangeInterests={onChangeInterests} />);
    expect(screen.getByText(tr('interests.title'))).toBeTruthy();
    expect(screen.getByText(tr('interests.hint'))).toBeTruthy();
    await fireEvent.press(screen.getByText(tr('notif.group.fish')));
    expect(onChangeInterests).toHaveBeenCalledWith(['bird', 'mammal', 'insect', 'plant', 'other']);
  });

  it('is absent where the app does not offer it', async () => {
    await render(<SettingsScreen {...renderSettings()} />);
    expect(screen.queryByText(tr('interests.title'))).toBeNull();
  });
});
