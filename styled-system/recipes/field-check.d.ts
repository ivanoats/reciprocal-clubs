/* eslint-disable */
import type { ConditionalValue } from '../types/index';
import type { DistributiveOmit, Pretty } from '../types/system-types';

interface FieldCheckVariant {
  
}

type FieldCheckVariantMap = {
  [key in keyof FieldCheckVariant]: Array<FieldCheckVariant[key]>
}



export type FieldCheckVariantProps = {
  [key in keyof FieldCheckVariant]?: ConditionalValue<FieldCheckVariant[key]> | undefined
}

export interface FieldCheckRecipe {
  
  __type: FieldCheckVariantProps
  (props?: FieldCheckVariantProps): string
  raw: (props?: FieldCheckVariantProps) => FieldCheckVariantProps
  variantMap: FieldCheckVariantMap
  variantKeys: Array<keyof FieldCheckVariant>
  splitVariantProps<Props extends FieldCheckVariantProps>(props: Props): [FieldCheckVariantProps, Pretty<DistributiveOmit<Props, keyof FieldCheckVariantProps>>]
  getVariantProps: (props?: FieldCheckVariantProps) => FieldCheckVariantProps
}


export declare const fieldCheck: FieldCheckRecipe