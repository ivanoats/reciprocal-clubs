import { memo, splitProps } from '../helpers.mjs';
import { createRecipe, mergeRecipes } from './create-recipe.mjs';

const fieldInputFn = /* @__PURE__ */ createRecipe('fieldInput', {}, [])

const fieldInputVariantMap = {
  "status": [
    "success"
  ]
}

const fieldInputVariantKeys = Object.keys(fieldInputVariantMap)

export const fieldInput = /* @__PURE__ */ Object.assign(memo(fieldInputFn.recipeFn), {
  __recipe__: true,
  __name__: 'fieldInput',
  __getCompoundVariantCss__: fieldInputFn.__getCompoundVariantCss__,
  raw: (props) => props,
  variantKeys: fieldInputVariantKeys,
  variantMap: fieldInputVariantMap,
  merge(recipe) {
    return mergeRecipes(this, recipe)
  },
  splitVariantProps(props) {
    return splitProps(props, fieldInputVariantKeys)
  },
  getVariantProps: fieldInputFn.getVariantProps,
})