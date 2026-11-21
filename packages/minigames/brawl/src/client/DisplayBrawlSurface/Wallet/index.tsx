import { walletCopy } from "./copy.js";
import * as styles from "./styles.js";

type WalletProps = {
  /** Bills still in his wallet, and how many it held when the block started. */
  bills: number;
  billsMax: number;
  /** How much of the next bill to go is still left, one down to nought. */
  burn: number;
};

/**
 * The back room's clock (docs/minigames/brawl-crew-spec.md §5): his wallet, in the sign's clock
 * slot for the whole block. A note for every bill and what is left in dollars. The note that is
 * next burns down from its top edge through its song, so something on the clock is always moving;
 * when the song ends it leaves the sign for the stage and its place is a dashed outline. Empty is
 * the bell. It is the wall's alone — a phone is a pad, and the tablet says the dollars in its rail.
 */
export const Wallet = ({ bills, billsMax, burn }: WalletProps): JSX.Element => (
  <div className={styles.plate} data-brawl-wallet={bills} data-brawl-wallet-last={bills <= 1}>
    <span className={styles.label}>{walletCopy.label}</span>
    <span className={styles.bills}>
      {Array.from({ length: billsMax }, (_unused, index) => (
        <span key={index} className={styles.bill} data-state={index < bills ? "left" : "gone"} data-brawl-bill="">
          {index === bills - 1 && burn < 1 && <span className={styles.burnt} ref={styles.applyBurnt(burn)} data-brawl-bill-burn={Math.round(burn * 100)} />}
          {/* Keyed by the count, so each bill that goes is a new note flying off, once. */}
          {index === bills && <span key={bills} className={styles.flown} data-brawl-bill-flown="" aria-hidden="true" />}
        </span>
      ))}
    </span>
    <span className={styles.dollars}>{walletCopy.dollars(bills)}</span>
  </div>
);

type WalletLineProps = {
  /** How much of the wallet's clock is left, one down to nought. */
  left: number;
  /** Under the last bill the line is the loudest thing on the sign. */
  isLast: boolean;
};

/**
 * The wallet as a length: the tube still lit in the sign's track, for the block's own 120 seconds.
 * The house clock's line (`MinigameTimerLine`) drawn from the sim's tick instead of the engine's
 * timer, which this game does not have.
 */
export const WalletLine = ({ left, isLast }: WalletLineProps): JSX.Element => (
  <div className={isLast ? styles.lineLast : styles.line} ref={styles.applyLineWidth(left)} aria-hidden="true" data-brawl-wallet-line={Math.round(left * 100)}>
    {left > 0 && <span className={styles.lineTip} />}
  </div>
);
