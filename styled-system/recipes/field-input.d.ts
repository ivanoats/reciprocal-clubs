/* eslint-disable */
import type { ConditionalValue } from '../types/index';
import type { DistributiveOmit, Pretty } from '../types/system-types';

interface FieldInputVariant {
  status: "success"
}

type FieldInputVariantMap = {
  [key in keyof FieldInputVariant]: Array<FieldInputVariant[key]>
}



export type FieldInputVariantProps = {
  [key in keyof FieldInputVariant]?: ConditionalValue<FieldInputVariant[key]> | undefined
}

export interface FieldInputRecipe {
  
  __type: FieldInputVariantProps
  (props?: FieldInputVariantProps): string
  raw: (props?: FieldInputVariantProps) => FieldInputVariantProps
  variantMap: FieldInputVariantMap
  variantKeys: Array<keyof FieldInputVariant>
  splitVariantProps<Props extends FieldInputVariantProps>(props: Props): [FieldInputVariantProps, Pretty<DistributiveOmit<Props, keyof FieldInputVariantProps>>]
  getVariantProps: (props?: FieldInputVariantProps) => FieldInputVariantProps
}


export declare const fieldInput: FieldInputRecipe