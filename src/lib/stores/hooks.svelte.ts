import { store, type RootState } from './index';

export function useSelect<T>(selector: (state: RootState) => T) {
  // 1. Initialize state with current Redux snapshot
  let value = $state(selector(store.getState()));

  // 2. Automatically update the rune on changes
  $effect(() => {
    const unsubscribe = store.subscribe(() => {
      value = selector(store.getState());
    });
    return unsubscribe;
  });

  // 3. Return a getter function
  return () => value;
}