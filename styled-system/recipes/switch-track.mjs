import { memo, splitProps } from '../helpers.mjs';
import { createRecipe, mergeRecipes } from './create-recipe.mjs';

const switchTrackFn = /* @__PURE__ */ createRecipe('switchTrack', {}, [])

const switchTrackVariantMap = {
  "on": [
    "true"
  ]
}

const switchTrackVariantKeys = Object.keys(switchTrackVariantMap)

export const switchTrack = /* @__PURE__ */ Object.assign(memo(switchTrackFn.recipeFn), {
  __recipe__: true,
  __name__: 'switchTrack',
  __getCompoundVariantCss__: switchTrackFn.__getCompoundVariantCss__,
  raw: (props) => props,
  variantKeys: switchTrackVariantKeys,
  variantMap: switchTrackVariantMap,
  merge(recipe) {
    return mergeRecipes(this, recipe)
  },
  splitVariantProps(props) {
    return splitProps(props, switchTrackVariantKeys)
  },
  getVariantProps: switchTrackFn.getVariantProps,
})