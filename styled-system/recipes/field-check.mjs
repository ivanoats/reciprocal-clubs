import { memo, splitProps } from '../helpers.mjs';
import { createRecipe, mergeRecipes } from './create-recipe.mjs';

const fieldCheckFn = /* @__PURE__ */ createRecipe('fieldCheck', {}, [])

const fieldCheckVariantMap = {}

const fieldCheckVariantKeys = Object.keys(fieldCheckVariantMap)

export const fieldCheck = /* @__PURE__ */ Object.assign(memo(fieldCheckFn.recipeFn), {
  __recipe__: true,
  __name__: 'fieldCheck',
  __getCompoundVariantCss__: fieldCheckFn.__getCompoundVariantCss__,
  raw: (props) => props,
  variantKeys: fieldCheckVariantKeys,
  variantMap: fieldCheckVariantMap,
  merge(recipe) {
    return mergeRecipes(this, recipe)
  },
  splitVariantProps(props) {
    return splitProps(props, fieldCheckVariantKeys)
  },
  getVariantProps: fieldCheckFn.getVariantProps,
})