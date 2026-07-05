

import { writable } from 'svelte/store';
import type { RecommendationPreferencesDTO } from '../dtos/recommendationTypes_dtos';

export const recommendationPreferencesStore = writable<RecommendationPreferencesDTO | null>(null);