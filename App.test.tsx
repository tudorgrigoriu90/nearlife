import AsyncStorage from '@react-native-async-storage/async-storage';
import { act, fireEvent, render, screen, waitFor } from '@testing-library/react-native';
import { BackHandler } from 'react-native';
import App from './App';
import {
  getLocationFixOnce,
  requestLocationAccess,
  requestLocationPermission,
  requestNotificationPermission,
  getNotificationPermission,
} from './lib/permissions';
import { CONSENT_STORAGE_KEY } from './lib/consentStore';
import { HOMETOWN_STORAGE_KEY } from './lib/hometownStore';
import { ONBOARDING_STORAGE_KEY } from './lib/onboardingStore';
import { createTranslator } from './lib/i18n';
import { KRONOBERG_SPECIES } from './lib/species/kronoberg';
import { commonNameFor } from './lib/species/localized';
import { thisWeek } from './lib/thisWeek';
import { monthOf } from './lib/season';
import { checkPlayUpdate, startPlayUpdate } from './lib/appUpdate';

jest.mock('@react-native-async-storage/async-storage', () =>
  require('@react-native-async-storage/async-storage/jest/async-storage-mock'),
);

// The collection is persisted on-device since T-165, so it now survives between renders — which is
// the point, but it also means it survives between *tests*. Clear it so each case starts from a
// known collection rather than inheriting the previous one's spots.
beforeEach(async () => {
  await AsyncStorage.clear();
});

// Onboarding asks the OS for permissions; mock to a deterministic "granted" so the flow is drivable.
jest.mock('./lib/permissions', () => ({
  requestLocationPermission: jest.fn(async () => 'granted'),
  requestLocationAccess: jest.fn(async () => 'granted'),
  getLocationFixOnce: jest.fn(async () => ({ latitude: 56.879, longitude: 14.806 })),
  getCatchFix: jest.fn(async () => ({ latitude: 56.879, longitude: 14.806, accuracyM: 10 })), // Växjö
  requestNotificationPermission: jest.fn(async () => 'granted'),
  getNotificationPermission: jest.fn(async () => 'granted'),
  getDevicePushToken: jest.fn(async () => null),
  onPushTokenChange: jest.fn(() => () => {}),
  showNotificationsInForeground: jest.fn(),
  // Captures the app's tap listener so a test can "tap" a notification (T-031).
  onNotificationTap: jest.fn((listener: (speciesId: string) => void) => {
    tapListener = listener;
    return () => {};
  }),
}));
let tapListener: ((speciesId: string) => void) | null = null;

// Account deletion talks to Supabase; stub the network half so the app-side reset can be tested.
// T-401: Play's update service, faked; one test offers a newer version.
jest.mock('./lib/appUpdate', () => ({
  ...jest.requireActual('./lib/appUpdate'),
  checkPlayUpdate: jest.fn(async () => ({ available: false, version: null })),
  startPlayUpdate: jest.fn(async () => true),
}));
jest.mock('./lib/supabase', () => ({
  getSupabase: () => ({}),
  ensureAnonymousSession: jest.fn(async () => 'user-1'),
}));
// T-348: note photos live in the app's folder; the deletion test checks they go with the account.
const mockClearNotePhotos = jest.fn();
jest.mock('./lib/notePhotos', () => ({
  ExpoNotePhotoFiles: jest.fn().mockImplementation(() => ({
    keep: jest.fn(() => null),
    uri: (name: string) => name,
    clear: () => mockClearNotePhotos(),
  })),
}));

jest.mock('./lib/accountDeletion', () => ({
  ...jest.requireActual('./lib/accountDeletion'),
  deleteAccount: jest.fn(async () => ({ ok: true })),
}));

// The catch minigame's timers/gestures are covered by its own tests; here we stub it so App's
// catch-resolution branch (success → Caught + protect tip) is exercised deterministically.
jest.mock('./components/minigame/CatchMinigame', () => {
  const { Pressable, Text } = require('react-native');
  return {
    __esModule: true,
    default: ({ onComplete }: { onComplete: (o: { success: boolean; score: number }) => void }) => (
      <Pressable onPress={() => onComplete({ success: true, score: 1 })}>
        <Text>__WIN__</Text>
      </Pressable>
    ),
  };
});

const tr = createTranslator('en');
const month = monthOf(new Date());
// Onboarding auto-spots the first active-this-week species; the tabs' This Week then reorders it
// down (spotted = not "new"), so the *top rendered row* is the first active species with the
// starter marked spotted — the one we can deterministically tap (top of the virtualized list).
const onboardingStarter = thisWeek(KRONOBERG_SPECIES, month, new Set())[0].species;
const topRow = thisWeek(KRONOBERG_SPECIES, month, new Set([onboardingStarter.id]))[0].species;

const FLOW_TIMEOUT = 30000;

// RNTL 14's render + fireEvent are async (wrap in act) — await each press so state flushes before
// the next query, especially across screen transitions.
async function press(name: string | RegExp, opts?: { exact?: boolean }) {
  await fireEvent.press(await screen.findByText(name, opts));
}

// Age-gate (T-089) sits right after welcome. Compute years relative to "now" so the adult/minor
// paths stay correct whenever the suite runs.
const ADULT_BIRTH_YEAR = String(new Date().getFullYear() - 30);
const MINOR_BIRTH_YEAR = String(new Date().getFullYear() - 5);

async function completeOnboarding(
  birthYear: string | { rendered?: boolean; firstCardOpen?: boolean } = ADULT_BIRTH_YEAR,
) {
  const opts = typeof birthYear === 'string' ? {} : birthYear;
  const year = typeof birthYear === 'string' ? birthYear : ADULT_BIRTH_YEAR;
  if (!opts.rendered) await render(<App />);
  await press(tr('onboarding.welcome.cta'));
  // Age-gate: enter a birth year, then continue (T-089).
  await fireEvent.changeText(
    await screen.findByPlaceholderText(tr('onboarding.age.placeholder')),
    year,
  );
  await press(tr('onboarding.age.cta'));
  await press(tr('onboarding.location.cta'));
  await press(tr('onboarding.hometown.cta', { region: 'Kronoberg' })); // location granted → confirm
  // An under-13 is never asked for notifications (T-281).
  if (year !== MINOR_BIRTH_YEAR) await press(tr('onboarding.notif.cta'));
  // The first-spotted card shows the starter's always-free mission content (T-059: content is
  // passed in — guards against the card losing its content when the source became a prop).
  expect(await screen.findByText(tr('card.give'))).toBeTruthy();
  await press(tr('onboarding.firstSpotted.cta'));
  if (opts.firstCardOpen) return; // a queued notification tap opens a card instead of the tabs
  await screen.findByText(tr('thisWeek.honesty')); // landed on the tabs
}

// Android's system back (T-232): capture the app's hardware-back listener so a test can press it.
// The return value is what Android acts on: true = handled in the app, false = leave the app.
type BackListener = Parameters<typeof BackHandler.addEventListener>[1];
let backListeners: BackListener[] = [];
beforeEach(() => {
  backListeners = [];
  jest.spyOn(BackHandler, 'addEventListener').mockImplementation((_event, handler) => {
    backListeners.push(handler);
    return { remove: () => (backListeners = backListeners.filter((h) => h !== handler)) };
  });
});
async function systemBack(): Promise<boolean> {
  let handled = false;
  await act(async () => {
    handled = backListeners.some((h) => h({} as never) === true);
  });
  return handled;
}

describe('App', () => {
  it('boots into the compliance-shaped onboarding flow', async () => {
    await render(<App />);
    expect(await screen.findByText(tr('onboarding.welcome.title'))).toBeTruthy();
  });

  it(
    'drives the full loop: onboarding → catch (success) → protect tip → pledge',
    async () => {
      await completeOnboarding();

      // Tap the top active species → its card (always-free mission content shows).
      await press(commonNameFor(topRow, 'en'));
      expect(await screen.findByText(tr('card.give'))).toBeTruthy();

      // Catch it (stubbed minigame → success) → contextual protect tip → continue back to the card.
      await press(tr('card.findNearby'), { exact: false });
      await press('__WIN__');
      await press(tr('catch.continue'));

      // Pledge a give action → Helped-tier confirmation. (Button renders "✓ <label>".)
      await fireEvent.press((await screen.findAllByText(tr('card.pledge'), { exact: false }))[0]);
      expect(await screen.findByText(tr('pledge.thanks'))).toBeTruthy();
      await press(tr('pledge.done'));
    },
    FLOW_TIMEOUT,
  );

  it(
    'reaches Settings, exports data, and switches to the Almanac tab',
    async () => {
      await completeOnboarding();

      await press(tr('nav.settings'), { exact: false });
      await press(tr('settings.exportData'));
      expect(await screen.findByText(tr('export.title'))).toBeTruthy(); // export view opened
      await press(tr('settings.done')); // close export view (its own Done)
      await press(tr('settings.done')); // close settings → tabs
      await press(tr('almanac.title'));
      expect(await screen.findByText(tr('almanac.filter.all'))).toBeTruthy();
      // Species loaded through the repository seam (T-057), not the bundled module directly: the
      // progress total reflects the loaded catalogue (would be 0 if the async load never resolved).
      // One species is spotted by onboarding, so discovered = 1.
      expect(
        screen.getByText(
          tr('almanac.progress', { discovered: 1, total: KRONOBERG_SPECIES.length }),
        ),
      ).toBeTruthy();
    },
    FLOW_TIMEOUT,
  );

  it(
    'routes an under-13 user to the minimal-data path: the analytics opt-in is withheld',
    async () => {
      await completeOnboarding(MINOR_BIRTH_YEAR); // age ~5 → restricted (T-089)

      await press(tr('nav.settings'), { exact: false });
      // The analytics toggle is removed entirely (not merely defaulted off), with an explanatory note.
      expect(screen.queryByText(tr('consent.analytics'))).toBeNull();
      expect(screen.getByText(tr('consent.restricted'))).toBeTruthy();
      // T-281: push, email linking and purchases are withheld as well; location stays.
      expect(screen.queryByText(tr('consent.notifications'))).toBeNull();
      expect(screen.queryByText(tr('settings.linkEmail'))).toBeNull();
      expect(screen.queryByText(tr('settings.store'))).toBeNull();
      expect(screen.getByText(tr('consent.location'))).toBeTruthy();
      expect(JSON.parse((await AsyncStorage.getItem(CONSENT_STORAGE_KEY)) ?? '{}').notifications).not.toBe(true);
    },
    FLOW_TIMEOUT,
  );

  it(
    'records notification consent from the onboarding opt-in, and only when the OS granted it',
    async () => {
      const storedNotificationConsent = async () =>
        JSON.parse((await AsyncStorage.getItem(CONSENT_STORAGE_KEY)) ?? '{}').notifications;

      await completeOnboarding();
      expect(await storedNotificationConsent()).toBe(true);

      await screen.unmount();
      await AsyncStorage.clear();
      (requestNotificationPermission as jest.Mock).mockResolvedValueOnce('denied');
      await completeOnboarding();
      expect(await storedNotificationConsent()).not.toBe(true);
    },
    FLOW_TIMEOUT,
  );

  it(
    'turns notification consent off when the OS permission was revoked in system settings (T-300)',
    async () => {
      const storedNotificationConsent = async () =>
        JSON.parse((await AsyncStorage.getItem(CONSENT_STORAGE_KEY)) ?? '{}').notifications;
      await completeOnboarding();
      expect(await storedNotificationConsent()).toBe(true);
      // The user switches notifications off in Android settings, then the app starts again.
      await screen.unmount();
      (getNotificationPermission as jest.Mock).mockResolvedValue('denied');
      await render(<App />);
      await screen.findByText(tr('thisWeek.honesty'));
      await waitFor(async () => expect(await storedNotificationConsent()).toBe(false));
      (getNotificationPermission as jest.Mock).mockResolvedValue('granted');
    },
    FLOW_TIMEOUT,
  );

  it(
    'opens the tapped species card from a notification that arrived before onboarding finished',
    async () => {
      await render(<App />);
      // Cold start: the tap is delivered while onboarding is still on screen.
      await act(async () => tapListener?.('moose'));
      expect(screen.queryByText(tr('card.give'))).toBeNull();
      await completeOnboarding({ rendered: true, firstCardOpen: true });
      expect(
        await screen.findByText(
          commonNameFor(
            KRONOBERG_SPECIES.find((s) => s.id === 'moose')!,
            'en',
          ),
        ),
      ).toBeTruthy();
      expect(screen.getByText(tr('card.give'))).toBeTruthy();
    },
    FLOW_TIMEOUT,
  );

  it(
    'remembers onboarding across a restart and goes straight to the app (T-209)',
    async () => {
      await completeOnboarding();
      await screen.unmount();
      await render(<App />);
      expect(await screen.findByText(tr('thisWeek.honesty'))).toBeTruthy();
      expect(screen.queryByText(tr('onboarding.welcome.title'))).toBeNull();
    },
    FLOW_TIMEOUT,
  );

  it(
    'keeps an under-13 account on the minimal-data path after a restart',
    async () => {
      await completeOnboarding(MINOR_BIRTH_YEAR);
      await screen.unmount();
      await render(<App />);
      await press(tr('nav.settings'), { exact: false });
      expect(screen.queryByText(tr('consent.analytics'))).toBeNull();
      expect(screen.getByText(tr('consent.restricted'))).toBeTruthy();
    },
    FLOW_TIMEOUT,
  );

  it(
    'switches off notifications an under-13 account had on before T-281, at the next start',
    async () => {
      await completeOnboarding(MINOR_BIRTH_YEAR);
      await screen.unmount();
      const stored = JSON.parse((await AsyncStorage.getItem(CONSENT_STORAGE_KEY)) ?? '{}');
      await AsyncStorage.setItem(CONSENT_STORAGE_KEY, JSON.stringify({ ...stored, notifications: true }));
      await render(<App />);
      await screen.findByText(tr('thisWeek.honesty'));
      await waitFor(async () =>
        expect(JSON.parse((await AsyncStorage.getItem(CONSENT_STORAGE_KEY)) ?? '{}').notifications).toBe(false),
      );
    },
    FLOW_TIMEOUT,
  );

  it(
    'erases onboarding and the hometown with the account, back to first run',
    async () => {
      await completeOnboarding();
      expect(await AsyncStorage.getItem(HOMETOWN_STORAGE_KEY)).not.toBeNull();
      await press(tr('nav.settings'), { exact: false });
      await press(tr('settings.deleteAccount'));
      await press(tr('delete.confirm'));
      expect(await screen.findByText(tr('onboarding.welcome.title'))).toBeTruthy();
      expect(await AsyncStorage.getItem(ONBOARDING_STORAGE_KEY)).toBeNull();
      expect(await AsyncStorage.getItem(HOMETOWN_STORAGE_KEY)).toBeNull();
      expect(mockClearNotePhotos).toHaveBeenCalled(); // the note photos too (T-348)
    },
    FLOW_TIMEOUT,
  );

  it(
    'erases the collection and every other device setting with the account (T-269)',
    async () => {
      await completeOnboarding(); // spots the starter species
      await press(commonNameFor(topRow, 'en')); // opens and spots a second one
      await systemBack();
      await press(tr('nav.settings'), { exact: false });
      await press(tr('lang.sv'));
      const sv = createTranslator('sv');
      expect(await AsyncStorage.getItem('nearby.collection.v1')).not.toBeNull();
      await press(sv('settings.deleteAccount'));
      await press(sv('delete.confirm'));
      // Back to first run in the device language, not the deleted user's choice.
      expect(await screen.findByText(tr('onboarding.welcome.title'))).toBeTruthy();
      const left = (await AsyncStorage.getAllKeys()).filter((k) => k.startsWith('nearby.'));
      expect(left).toEqual([]);
      // Re-onboard: the new account starts empty, so its first write holds only the new starter.
      await completeOnboarding({ rendered: true });
      const saved = JSON.parse((await AsyncStorage.getItem('nearby.collection.v1')) ?? '{}');
      expect(saved.records.map((r: { speciesId: string }) => r.speciesId)).toEqual([
        onboardingStarter.id,
      ]);
    },
    FLOW_TIMEOUT,
  );

  it(
    'allowing location in onboarding turns the Location switch on (T-272)',
    async () => {
      await completeOnboarding();
      await press(tr('nav.settings'), { exact: false });
      expect(screen.getAllByRole('switch')[0].props.value).toBe(true);
      const stored = JSON.parse((await AsyncStorage.getItem(CONSENT_STORAGE_KEY)) ?? '{}');
      expect(stored.location).toBe(true);
    },
    FLOW_TIMEOUT,
  );

  it(
    'the Location switch asks the OS when turned on and stays off when refused (T-272)',
    async () => {
      await completeOnboarding();
      await press(tr('nav.settings'), { exact: false });
      const locationSwitch = () => screen.getAllByRole('switch')[0];
      await fireEvent(locationSwitch(), 'valueChange', false);
      expect(locationSwitch().props.value).toBe(false);
      (requestLocationAccess as jest.Mock).mockResolvedValueOnce('denied');
      await fireEvent(locationSwitch(), 'valueChange', true);
      await act(async () => {});
      expect(requestLocationAccess).toHaveBeenCalled();
      expect(locationSwitch().props.value).toBe(false);
    },
    FLOW_TIMEOUT,
  );

  it(
    'preview mode: a This Week tap does not spot, and the banner sets the home county (T-272)',
    async () => {
      (requestLocationPermission as jest.Mock).mockResolvedValueOnce('denied');
      await render(<App />);
      await press(tr('onboarding.welcome.cta'));
      await fireEvent.changeText(
        await screen.findByPlaceholderText(tr('onboarding.age.placeholder')),
        ADULT_BIRTH_YEAR,
      );
      await press(tr('onboarding.age.cta'));
      await press(tr('onboarding.location.cta')); // denied → no county to confirm
      await press(tr('onboarding.notif.cta'));
      await press(tr('onboarding.firstSpotted.cta'));
      expect(await screen.findByText(tr('preview.banner'))).toBeTruthy();
      // Look-only: the card opens, and the sighting is not recorded.
      const before = await AsyncStorage.getItem('nearby.collection.v1');
      await press(commonNameFor(topRow, 'en'));
      expect(await screen.findByText(`${tr('preview.setHomeToPlay')} →`)).toBeTruthy();
      expect(await AsyncStorage.getItem('nearby.collection.v1')).toBe(before);
      await systemBack();
      // One tap on the banner: permission, a fix in Växjö, Kronoberg becomes home.
      (requestLocationAccess as jest.Mock).mockResolvedValueOnce('granted');
      (getLocationFixOnce as jest.Mock).mockResolvedValueOnce({
        latitude: 56.879,
        longitude: 14.806,
      });
      await press(`${tr('preview.setHome')} →`);
      await screen.findByText(tr('thisWeek.honesty'));
      expect(screen.queryByText(tr('preview.banner'))).toBeNull();
      expect(await AsyncStorage.getItem(HOMETOWN_STORAGE_KEY)).not.toBeNull();
    },
    FLOW_TIMEOUT,
  );

  it(
    'keeps the language chosen in Settings across a restart (T-211)',
    async () => {
      await completeOnboarding();
      await press(tr('nav.settings'), { exact: false });
      await press(tr('lang.sv'));
      await screen.unmount();
      await render(<App />);
      const sv = createTranslator('sv');
      expect(await screen.findByText(sv('thisWeek.honesty'))).toBeTruthy();
    },
    FLOW_TIMEOUT,
  );

  it(
    'only records notification consent from Settings when Android grants the permission (T-213)',
    async () => {
      // Onboarding with the OS saying no: consent stays off.
      (requestNotificationPermission as jest.Mock).mockResolvedValueOnce('denied');
      await completeOnboarding();
      const stored = async () =>
        JSON.parse((await AsyncStorage.getItem(CONSENT_STORAGE_KEY)) ?? '{}').notifications;
      await press(tr('nav.settings'), { exact: false });
      const notificationsSwitch = () => screen.getAllByRole('switch')[1];

      // Switch on, OS still says no → nothing recorded, so no device gets registered.
      (requestNotificationPermission as jest.Mock).mockResolvedValueOnce('denied');
      await act(async () => fireEvent(notificationsSwitch(), 'valueChange', true));
      expect(await stored()).not.toBe(true);

      // Switch on, OS grants → consent recorded.
      await act(async () => fireEvent(notificationsSwitch(), 'valueChange', true));
      expect(await stored()).toBe(true);
    },
    FLOW_TIMEOUT,
  );

  it(
    'keeps the free-catch allowance across a restart (T-200)',
    async () => {
      await completeOnboarding();
      await press(commonNameFor(topRow, 'en'));
      expect(await screen.findByText(tr('catch.remaining', { count: 3 }))).toBeTruthy();
      await press(tr('card.findNearby'), { exact: false });
      await press('__WIN__');
      await press(tr('catch.continue'));

      await screen.unmount();
      await render(<App />);
      await press(tr('almanac.title'));
      // The caught species offers no second catch this season (T-298 · review B-29).
      await press(commonNameFor(topRow, 'en'));
      expect(await screen.findByText(tr('card.caughtThisSeason'))).toBeTruthy();
      expect(await systemBack()).toBe(true);
      // Another species shows the allowance. Before T-200 it lived in component state and read 3.
      await press(commonNameFor(onboardingStarter, 'en'));
      expect(await screen.findByText(tr('catch.remaining', { count: 2 }))).toBeTruthy();
    },
    FLOW_TIMEOUT,
  );
  it(
    'Android back steps back inside the app and only leaves it from the home screen (T-232)',
    async () => {
      await completeOnboarding();

      // Species card → back → the This Week list, not out of the app.
      await press(commonNameFor(topRow, 'en'));
      expect(await screen.findByText(tr('card.give'))).toBeTruthy();
      expect(await systemBack()).toBe(true);
      expect(await screen.findByText(tr('thisWeek.honesty'))).toBeTruthy();

      // A screen opened from a screen: Settings → export → back → Settings → back → tabs.
      await press(tr('nav.settings'), { exact: false });
      await press(tr('settings.exportData'));
      expect(await screen.findByText(tr('export.title'))).toBeTruthy();
      expect(await systemBack()).toBe(true);
      expect(await screen.findByText(tr('settings.exportData'))).toBeTruthy();
      expect(await systemBack()).toBe(true);
      expect(await screen.findByText(tr('thisWeek.honesty'))).toBeTruthy();

      // Another tab → back → This Week; from there back is the app's to give up.
      await press(tr('almanac.title'));
      expect(await screen.findByText(tr('almanac.filter.all'))).toBeTruthy();
      expect(await systemBack()).toBe(true);
      expect(await screen.findByText(tr('thisWeek.honesty'))).toBeTruthy();
      expect(await systemBack()).toBe(false);
    },
    FLOW_TIMEOUT,
  );
  it(
    'Android back steps back through onboarding and leaves only from the welcome screen (T-233)',
    async () => {
      await render(<App />);
      await press(tr('onboarding.welcome.cta'));
      expect(await screen.findByPlaceholderText(tr('onboarding.age.placeholder'))).toBeTruthy();
      expect(await systemBack()).toBe(true);
      expect(await screen.findByText(tr('onboarding.welcome.title'))).toBeTruthy();
      expect(await systemBack()).toBe(false);

      // From the first sighting card, back finishes like its own button: into the app.
      await press(tr('onboarding.welcome.cta'));
      await fireEvent.changeText(
        await screen.findByPlaceholderText(tr('onboarding.age.placeholder')),
        ADULT_BIRTH_YEAR,
      );
      await press(tr('onboarding.age.cta'));
      await press(tr('onboarding.location.cta'));
      await press(tr('onboarding.hometown.cta', { region: 'Kronoberg' }));
      await press(tr('onboarding.notif.cta'));
      expect(await screen.findByText(tr('onboarding.firstSpotted.cta'))).toBeTruthy();
      expect(await systemBack()).toBe(true);
      expect(await screen.findByText(tr('thisWeek.honesty'))).toBeTruthy();
    },
    FLOW_TIMEOUT,
  );
  it(
    'keeps the second language after switching the app language (Romanian under Swedish)',
    async () => {
      await completeOnboarding();
      // The Director's order: second language picked while the app is in English…
      await press(tr('nav.settings'), { exact: false });
      await act(async () => {
        const switches = screen.getAllByRole('switch'); // consent toggles come first
        fireEvent(switches[switches.length - 1], 'valueChange', true);
      });
      await fireEvent.press(await screen.findByTestId('dual-locale-ro'));
      // …then the app language switched to Swedish.
      // "Svenska" is listed twice (app language, then second-language options); the first is the app's.
      await fireEvent.press(screen.getAllByText(tr('lang.sv'))[0]);
      const sv = createTranslator('sv');
      await press(sv('settings.done'));
      await press(commonNameFor(topRow, 'sv'), { exact: false });
      expect(await screen.findByText(sv('card.give'))).toBeTruthy();
      expect(await screen.findByText(/Română/)).toBeTruthy();
    },
    FLOW_TIMEOUT,
  );
  it(
    '"I saw…": naming a species and picking its photo adds it to the almanac (T-242)',
    async () => {
      await completeOnboarding();
      const target = KRONOBERG_SPECIES.find(
        (sp) => sp.id !== onboardingStarter.id && sp.id !== topRow.id && sp.category === 'bird',
      )!;
      await press(tr('quiz.entry'), { exact: false });
      await fireEvent.changeText(
        screen.getByPlaceholderText(tr('quiz.placeholder')),
        commonNameFor(target, 'en'),
      );
      await press(tr('quiz.next'));
      await fireEvent.press(await screen.findByTestId(`quiz-option-${target.id}`));
      expect(
        await screen.findByText(tr('quiz.added', { name: commonNameFor(target, 'en') })),
      ).toBeTruthy();
      // Back from the quiz returns to the app, and the species is now spotted in the almanac.
      expect(await systemBack()).toBe(true);
      await press(tr('almanac.title'));
      expect(await screen.findByText(commonNameFor(target, 'en'))).toBeTruthy();
    },
    FLOW_TIMEOUT,
  );
});

// T-296 · review B-24, B-39: a notification tap opens the species card in front of whatever is
// open; a minigame, the catch tip after it, a sign-in and the delete confirmation finish first.
describe('a newer version on Google Play (T-401)', () => {
  it(
    'offers the update in a banner; "Not now" hides that version for good',
    async () => {
      (checkPlayUpdate as jest.Mock).mockResolvedValueOnce({ available: true, version: '42' });
      await completeOnboarding();
      expect(await screen.findByText(tr('update.banner'))).toBeTruthy();
      await press(tr('update.later'));
      expect(screen.queryByText(tr('update.banner'))).toBeNull();
      expect(await AsyncStorage.getItem('nearby.updateDismissed.v1')).toBe('42');
    },
    FLOW_TIMEOUT,
  );

  it(
    "hands over to Play's update from the banner",
    async () => {
      (checkPlayUpdate as jest.Mock).mockResolvedValueOnce({ available: true, version: '42' });
      await completeOnboarding();
      await press(tr('update.action'));
      expect(startPlayUpdate).toHaveBeenCalledTimes(1);
      expect(screen.queryByText(tr('update.banner'))).toBeNull();
    },
    FLOW_TIMEOUT,
  );
});

describe('notification tap over an open screen', () => {
  const moose = KRONOBERG_SPECIES.find((s) => s.id === 'moose')!;
  const mooseName = () => commonNameFor(moose, 'en');
  const tap = async () => act(async () => tapListener?.('moose'));

  it(
    'closes Settings and the export to show the card',
    async () => {
      await completeOnboarding();
      await press(tr('nav.settings'), { exact: false });
      await press(tr('settings.exportData'));
      expect(await screen.findByText(tr('export.title'))).toBeTruthy();
      await tap();
      expect(await screen.findByText(mooseName())).toBeTruthy();
      expect(screen.queryByText(tr('export.title'))).toBeNull();
      expect(await systemBack()).toBe(true); // back from the card goes home, not to the export
      expect(await screen.findByText(tr('thisWeek.honesty'))).toBeTruthy();
    },
    FLOW_TIMEOUT,
  );

  it(
    'closes the "I saw…" quiz to show the card',
    async () => {
      await completeOnboarding();
      await press(tr('quiz.entry'), { exact: false });
      expect(await screen.findByPlaceholderText(tr('quiz.placeholder'))).toBeTruthy();
      await tap();
      expect(await screen.findByText(mooseName())).toBeTruthy();
      expect(screen.queryByPlaceholderText(tr('quiz.placeholder'))).toBeNull();
    },
    FLOW_TIMEOUT,
  );

  it(
    'lets a minigame and its catch tip finish, then opens the card',
    async () => {
      await completeOnboarding();
      await press(commonNameFor(topRow, 'en'));
      await press(tr('card.findNearby'), { exact: false });
      expect(await screen.findByText('__WIN__')).toBeTruthy();
      await tap();
      expect(screen.getByText('__WIN__')).toBeTruthy(); // not interrupted
      await press('__WIN__');
      expect(await screen.findByText(tr('catch.continue'))).toBeTruthy(); // the tip stays
      await press(tr('catch.continue'));
      expect(await screen.findByText(mooseName())).toBeTruthy();
    },
    FLOW_TIMEOUT,
  );

  it(
    'waits for the delete confirmation to be answered',
    async () => {
      await completeOnboarding();
      await press(tr('nav.settings'), { exact: false });
      await press(tr('settings.deleteAccount'));
      expect(await screen.findByText(tr('delete.title'))).toBeTruthy();
      await tap();
      expect(screen.getByText(tr('delete.title'))).toBeTruthy();
      await press(tr('delete.cancel'));
      expect(await screen.findByText(mooseName())).toBeTruthy();
    },
    FLOW_TIMEOUT,
  );

  it(
    'does not carry the out-of-catches sheet onto the new card',
    async () => {
      await completeOnboarding();
      // Three other species caught this season use the free catches (the count is derived from
      // the stored collection, T-200); a restart picks them up.
      const now = new Date().toISOString();
      const caught = KRONOBERG_SPECIES.filter((sp) => sp.id !== 'moose' && sp.id !== topRow.id)
        .slice(0, 3)
        .map((sp) => ({
          speciesId: sp.id,
          spottedAt: now,
          caughtAt: now,
          helpedAt: null,
          helpedKind: null,
          primeBonus: false,
        }));
      await AsyncStorage.setItem(
        'nearby.collection.v1',
        JSON.stringify({ version: 1, records: caught, pending: [] }),
      );
      await screen.unmount();
      await render(<App />);
      await press(commonNameFor(topRow, 'en'));
      await press(tr('card.findNearby'), { exact: false });
      expect(await screen.findByText(tr('paywall.title'))).toBeTruthy();
      await tap();
      expect(await screen.findByText(mooseName())).toBeTruthy();
      expect(screen.queryByText(tr('paywall.title'))).toBeNull();
    },
    FLOW_TIMEOUT,
  );
});

// T-334 · review I-17: Android's back button closes whatever is on top, one layer at a time, and
// only leaves the app from the tabs (T-232). Every overlay a test can open without a backend.
describe('system back from each overlay', () => {
  it(
    'closes Settings, the data export and the delete confirmation in turn',
    async () => {
      await completeOnboarding();
      await press(`⚙ ${tr('nav.settings')}`);
      expect(await screen.findByText(tr('settings.title'))).toBeTruthy();

      await press(tr('settings.exportData'));
      expect(await screen.findByText(tr('export.title'))).toBeTruthy();
      expect(await systemBack()).toBe(true);
      expect(await screen.findByText(tr('settings.title'))).toBeTruthy();

      await press(tr('settings.deleteAccount'));
      expect(await screen.findAllByText(tr('delete.title'))).not.toHaveLength(0);
      expect(await systemBack()).toBe(true);
      expect(await screen.findByText(tr('settings.title'))).toBeTruthy();

      expect(await systemBack()).toBe(true);
      expect(await screen.findByText(tr('thisWeek.honesty'))).toBeTruthy();
      // From the tabs, back leaves the app.
      expect(await systemBack()).toBe(false);
    },
    FLOW_TIMEOUT,
  );

  it(
    'closes Badges, Impact and "I saw…" back to the Almanac',
    async () => {
      await completeOnboarding();
      await press(tr('almanac.title'));
      for (const [open, title] of [
        // Each title carries its emoji, so match the words.
        [new RegExp(tr('nav.badges')), new RegExp(`^${tr('badges.title')} `)],
        [new RegExp(tr('nav.impact')), new RegExp(`^${tr('impact.title')} `)],
        [new RegExp(tr('quiz.entry')), new RegExp(` ${tr('quiz.title')}$`)],
        // T-353
        [new RegExp(tr('calendar.entry')), new RegExp(`^${tr('calendar.title')} `)],
      ] as const) {
        await press(open);
        expect(await screen.findAllByText(title)).not.toHaveLength(0);
        expect(await systemBack()).toBe(true);
        expect(await screen.findByText(new RegExp(tr('nav.badges')))).toBeTruthy();
      }
    },
    FLOW_TIMEOUT,
  );

  it(
    '"Learn the names" shows the first sighting with its Swedish name, and back closes it (T-351)',
    async () => {
      await completeOnboarding();
      await press(tr('almanac.title'));
      await press(tr('trainer.entry'), { exact: false });
      await press(tr('trainer.reveal'));
      expect(await screen.findByText(commonNameFor(onboardingStarter, 'sv'))).toBeTruthy();
      await press(tr('trainer.knew'));
      expect(await screen.findByText(tr('trainer.finished'))).toBeTruthy();
      expect(await systemBack()).toBe(true);
      expect(await screen.findByText(new RegExp(tr('nav.badges')))).toBeTruthy();
    },
    FLOW_TIMEOUT,
  );
});

// T-334 · review B-09, I-17: when the home county cannot be set from preview mode, the banner says
// why, and a "no" that only the system settings can lift opens them.
describe('setting the home county from preview mode', () => {
  async function toPreview() {
    (requestLocationPermission as jest.Mock).mockResolvedValueOnce('denied');
    await render(<App />);
    await press(tr('onboarding.welcome.cta'));
    await fireEvent.changeText(await screen.findByPlaceholderText(tr('onboarding.age.placeholder')), ADULT_BIRTH_YEAR);
    await press(tr('onboarding.age.cta'));
    await press(tr('onboarding.location.cta'));
    await press(tr('onboarding.notif.cta'));
    await press(tr('onboarding.firstSpotted.cta'));
    await screen.findByText(tr('preview.banner'));
  }

  it(
    'opens the phone settings after a blocked request, and explains',
    async () => {
      const { Linking } = jest.requireActual('react-native');
      const openSettings = jest.spyOn(Linking, 'openSettings').mockResolvedValue(undefined);
      await toPreview();
      (requestLocationAccess as jest.Mock).mockResolvedValueOnce('blocked');
      await press(`${tr('preview.setHome')} →`);
      expect(await screen.findByText(tr('preview.denied'), { exact: false })).toBeTruthy();
      expect(openSettings).toHaveBeenCalled();
    },
    FLOW_TIMEOUT,
  );

  it(
    'says so when the phone finds no position, and when it is outside Sweden',
    async () => {
      await toPreview();
      (requestLocationAccess as jest.Mock).mockResolvedValueOnce('granted');
      (getLocationFixOnce as jest.Mock).mockResolvedValueOnce(null);
      await press(`${tr('preview.setHome')} →`);
      expect(await screen.findByText(tr('preview.noFix'), { exact: false })).toBeTruthy();
      (requestLocationAccess as jest.Mock).mockResolvedValueOnce('granted');
      (getLocationFixOnce as jest.Mock).mockResolvedValueOnce({ latitude: 48.85, longitude: 2.35 }); // Paris
      await press(`${tr('preview.setHome')} →`);
      expect(await screen.findByText(tr('onboarding.outside.body'), { exact: false })).toBeTruthy();
      expect(await AsyncStorage.getItem(HOMETOWN_STORAGE_KEY)).toBeNull();
    },
    FLOW_TIMEOUT,
  );
});
