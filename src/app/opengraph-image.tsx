import { ImageResponse } from 'next/og';
import { BEAN, FLAME } from '../design/logo.ts';
import { COLOR } from '../design/tokens.ts';

export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';
export const alt = 'Emberly';

export default function Image() {
  return new ImageResponse(
    <div
      style={{
        display: 'flex',
        width: '100%',
        height: '100%',
        alignItems: 'center',
        justifyContent: 'center',
        background: COLOR.bg[0],
      }}
    >
      <svg width="360" height="360" viewBox="0 0 48 48">
        <path fill={COLOR.ember[0]} d={FLAME} />
        <path fill="none" stroke={COLOR.bg[0]} strokeWidth="3" strokeLinecap="round" d={BEAN} />
      </svg>
    </div>,
    size,
  );
}
