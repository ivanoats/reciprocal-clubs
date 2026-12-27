import { getPatternStyles, patternFns } from '../helpers.mjs';
import { css } from '../css/index.mjs';

const gridConfig = {
transform(props, { map }) {
  const { gap, columns, minChildWidth, ...rest } = props;
  const tracks = () => {
    if (columns != null) return map(columns, (v) => `repeat(${v}, minmax(0, 1fr))`);
    if (minChildWidth != null) return map(minChildWidth, (v) => `repeat(auto-fit, minmax(min(${v}, 100%), 1fr))`);
    return void 0;
  };
  return { display: "grid", gridTemplateColumns: tracks(), gap, ...rest };
},
defaultValues:{gap:'4'}}

export const getGridStyle = (styles = {}) => {
  const _styles = getPatternStyles(gridConfig, styles)
  return gridConfig.transform(_styles, patternFns)
}

export const grid = (styles) => css(getGridStyle(styles))
grid.raw = getGridStyle