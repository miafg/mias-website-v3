import { useEffect, useState } from 'react';
import type { IngredientWeightsResponse } from '../../../shared/ingredientWeightTypes';
import { getIngredientWeights } from '../lib/apiClient';

type IngredientWeightsState =
  | { status: 'loading' }
  | { status: 'loaded'; data: IngredientWeightsResponse }
  | { status: 'failed' };

let sharedIngredientWeightsRequest: Promise<IngredientWeightsResponse> | null = null;

function loadIngredientWeightsOnce(): Promise<IngredientWeightsResponse> {
  sharedIngredientWeightsRequest ??= getIngredientWeights().catch((error: unknown) => {
    sharedIngredientWeightsRequest = null;
    throw error;
  });
  return sharedIngredientWeightsRequest;
}

export function useIngredientWeights(): IngredientWeightsState {
  const [ingredientWeightsState, setIngredientWeightsState] = useState<IngredientWeightsState>({
    status: 'loading',
  });

  useEffect(() => {
    let isStillMounted = true;
    loadIngredientWeightsOnce()
      .then((data) => {
        if (isStillMounted) setIngredientWeightsState({ status: 'loaded', data });
      })
      .catch(() => {
        if (isStillMounted) setIngredientWeightsState({ status: 'failed' });
      });
    return () => {
      isStillMounted = false;
    };
  }, []);

  return ingredientWeightsState;
}
