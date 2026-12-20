import { create } from 'zustand';

import {
	persist,
	createJSONStorage,
} from 'zustand/middleware';

import AsyncStorage from '@react-native-async-storage/async-storage';

export type ThemeMode =
	| 'light'
	| 'dark'
	| 'system';

interface PreferencesData {
	theme: ThemeMode;
}

interface PreferencesStore extends PreferencesData {
	setTheme: (theme: ThemeMode) => void;
	resetPreferences: () => void;
}

type PreferencesLoadStatus =
	| 'loading'
	| 'ready'
	| 'error';

export const usePreferencesBoot = create<{
	status: PreferencesLoadStatus;
}>()(() => ({
	status: 'loading',
}));

export const usePreferencesStore =
	create<PreferencesStore>()(
		persist(
			(set) => ({
				theme: 'system',
				setTheme: (theme): void => {
					if (
						usePreferencesBoot.getState().status !== 'ready'
					) {
						return;
					}

					void Promise.resolve(
						set({ theme })
					).catch(error => {
						console.error('Failed to save theme:', error);
					});
				},

				resetPreferences: (): void => {
					if (
						usePreferencesBoot.getState().status !== 'ready'
					) {
						return;
					}

					void Promise.resolve(
						set({ theme: 'system' })
					).catch(error => {
						console.error('Failed to reset theme:', error);
					});
				},
			}),

			{
				name: '@taskflow/preferences',
				storage: createJSONStorage(() => AsyncStorage),
				version: 1,
				partialize: (state) => ({
					theme: state.theme,
				}),
				skipHydration: true,

				// Example migration from an older
				// boolean-based dark mode setting.
				migrate: (persisted, version) => {
					if (
						version === 0 &&
						typeof persisted === 'object' &&
						persisted !== null &&
						'darkMode' in persisted &&
						typeof persisted.darkMode === 'boolean'
					) {
						return {
							theme: persisted.darkMode
								? 'dark'
								: 'light',
						};
					}

					throw new Error(
						'Unsupported preferences version'
					);
				},

				// Validate current persisted data.
				merge: (persisted, current) => {
					if (persisted === undefined) {
						return current;
					}

					const data =
						persisted as Partial<PreferencesData>;

					if (
						!data ||
						!['light', 'dark', 'system'].includes(
							data.theme ?? ''
						)
					) {
						throw new Error(
							'Invalid stored theme'
						);
					}

					return {
						...current,
						theme: data.theme!,
					};
				},

				onRehydrateStorage: () => {
					return (_, error) => {
						if (error) {
							console.error(
								'Preferences hydration failed:',
								error
							);
						}
					};
				},
			}
		)
	);


let hydrationPromise: Promise<void> | null = null;
export function initializePreferences():Promise<void> {
  if (
    usePreferencesBoot.getState().status === 'ready'
  ) {
    return Promise.resolve();
  }

  if (hydrationPromise) {
    return hydrationPromise;
  }

  hydrationPromise = Promise.resolve()
    .then(async () => {
      usePreferencesBoot.setState({
        status: 'loading',
      });

      try {
        await usePreferencesStore.persist.rehydrate();

        if (
          !usePreferencesStore.persist.hasHydrated()
        ) {
          throw new Error(
            'Preferences hydration failed'
          );
        }

        usePreferencesBoot.setState({
          status: 'ready',
        });
      } catch (error) {
        console.error(error);

        usePreferencesBoot.setState({
          status: 'error',
        });
      }
    })
    .finally(() => {
      hydrationPromise = null;
    });

  return hydrationPromise;
}