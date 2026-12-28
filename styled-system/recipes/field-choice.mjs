import { memo, splitProps } from '../helpers.mjs';
import { createRecipe, mergeRecipes } from './create-recipe.mjs';

const fieldChoiceFn = /* @__PURE__ */ createRecipe('fieldChoice', {}, [])

const fieldChoiceVariantMap = {}

const fieldChoiceVariantKeys = Object.keys(fieldChoiceVariantMap)

export const fieldChoice = /* @__PURE__ */ Object.assign(memo(fieldChoiceFn.recipeFn), {
  __recipe__: true,
  __name__: 'fieldChoice',
  __getCompoundVariantCss__: fieldChoiceFn.__getCompoundVariantCss__,
  raw: (props) => props,
  variantKeys: fieldChoiceVariantKeys,
  variantMap: fieldChoiceVariantMap,
  merge(recipe) {
    return mergeRecipes(this, recipe)
  },
  splitVariantProps(props) {
    return splitProps(props, fieldChoiceVariantKeys)
  },
  getVariantProps: fieldChoiceFn.getVariantProps,
})