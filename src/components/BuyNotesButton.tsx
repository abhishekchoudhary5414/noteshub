'use client';

import { useRouter } from 'next/navigation';
import { Payment as CreditCardIcon } from '@mui/icons-material';
import styles from './BuyNotesButton.module.css';

interface BuyNotesButtonProps {
  notesId: string;
  price?: number;
  title?: string;
}

export default function BuyNotesButton({ notesId }: BuyNotesButtonProps) {
  const router = useRouter();

  return (
    <button
      type="button"
      className={styles.buyBtn}
      onClick={() => {
        if (typeof window !== 'undefined') {
          sessionStorage.setItem('nh_checkout_note_id', notesId);
        }
        router.push('/checkout');
      }}
    >
      <CreditCardIcon sx={{ fontSize: '1.1rem', marginRight: '0.4rem' }} />
      Buy Now
    </button>
  );
}
