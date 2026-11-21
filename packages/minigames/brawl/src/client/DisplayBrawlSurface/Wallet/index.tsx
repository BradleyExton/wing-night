import { walletCopy } from "./copy.js";
import * as styles from "./styles.js";

type WalletProps = {
  /** Bills still in his wallet, and how many it held when the block started. */
  bills: number;
  billsMax: number;
};

/**
 * The back room's clock (docs/minigames/brawl-crew-spec.md §5): his wallet, on the wall for the
 * whole block. A note for every bill, gone one at a time as the songs end, and what is left in
 * dollars. Empty is the bell. It is the wall's alone — a phone is a pad, and the tablet's street
 * has the thumbs over it.
 */
export const Wallet = ({ bills, billsMax }: WalletProps): JSX.Element => (
  <div className={styles.plate} data-brawl-wallet={bills} data-brawl-wallet-last={bills <= 1}>
    <span className={styles.label}>{walletCopy.label}</span>
    <span className={styles.bills}>
      {Array.from({ length: billsMax }, (_unused, index) => (
        <span key={index} className={styles.bill} data-state={index < bills ? "left" : "gone"} data-brawl-bill="" />
      ))}
    </span>
    <span className={styles.dollars}>{walletCopy.dollars(bills)}</span>
  </div>
);
