import { getPatternStyles, patternFns } from '../helpers.mjs';
import { css } from '../css/index.mjs';

const containerConfig = {
transform(props) {
  const { maxWidth, ...rest } = props;
  return { position: "relative", width: "100%", maxWidth, marginInline: "auto", paddingInline: { base: "4", md: "6" }, ...rest };
},
defaultValues:{maxWidth:'1080px'}}

export const getContainerStyle = (styles = {}) => {
  const _styles = getPatternStyles(containerConfig, styles)
  return containerConfig.transform(_styles, patternFns)
}

export const container = (styles) => css(getContainerStyle(styles))
container.raw = getContainerStyle