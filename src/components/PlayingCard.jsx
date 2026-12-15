import { memo } from 'react';
import { RANKS, SUITS, rankOf, suitOf } from '../lib/engine.js';
const PATHS = {
  spade: 'M12 2C9 7 3 9.500 3 14a4.500 4.500 0 0 0 8 2.800L9.500 22h5L13 16.800A4.500 4.500 0 0 0 21 14C21 9.500 15 7 12 2Z',
  heart: 'M12 21C5 15.500 2 12 2 8a5 5 0 0 1 10-1 5 5 0 0 1 10 1c0 4-3 7.500-10 13Z',
  diamond: 'M12 2l8 10-8 10-8-10Z',
  club: 'M12 2a4.500 4.500 0 0 0-3.300 7.600A4.500 4.500 0 1 0 11 17l-1.500 5h5L13 17a4.500 4.500 0 1 0 2.300-7.400A4.500 4.500 0 0 0 12 2Z'
};
export const Suit = ({ name, size = 14 }) => <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d={PATHS[name]} /></svg>;
function PlayingCard({ id, hidden = false, delay = 0 }) {
  const suit = SUITS[suitOf(id)], rank = RANKS[rankOf(id)];
  const corner = <span className="corner">{rank}<Suit name={suit} size={11} /></span>;
  return (
    <div className={hidden ? 'card down' : 'card'} style={{ animationDelay: delay + 'ms' }} role="img" aria-label={hidden ? 'Face down card' : `${rank} of ${suit}s`}>
      <div>
        <div className={suit === 'heart' || suit === 'diamond' ? 'face red' : 'face'}>{!hidden && <>{corner}<Suit name={suit} size={32} />{corner}</>}</div>
        <div className="back" />
      </div>
    </div>
  );
}
export default memo(PlayingCard);
