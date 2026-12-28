/* eslint-disable */
import type { ConditionalValue } from '../types/index';
import type { DistributiveOmit, Pretty } from '../types/system-types';

interface FieldChoiceVariant {
  
}

type FieldChoiceVariantMap = {
  [key in keyof FieldChoiceVariant]: Array<FieldChoiceVariant[key]>
}



export type FieldChoiceVariantProps = {
  [key in keyof FieldChoiceVariant]?: ConditionalValue<FieldChoiceVariant[key]> | undefined
}

export interface FieldChoiceRecipe {
  
  __type: FieldChoiceVariantProps
  (props?: FieldChoiceVariantProps): string
  raw: (props?: FieldChoiceVariantProps) => FieldChoiceVariantProps
  variantMap: FieldChoiceVariantMap
  variantKeys: Array<keyof FieldChoiceVariant>
  splitVariantProps<Props extends FieldChoiceVariantProps>(props: Props): [FieldChoiceVariantProps, Pretty<DistributiveOmit<Props, keyof FieldChoiceVariantProps>>]
  getVariantProps: (props?: FieldChoiceVariantProps) => FieldChoiceVariantProps
}


export declare const fieldChoice: FieldChoiceRecipe