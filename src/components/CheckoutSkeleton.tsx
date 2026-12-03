'use client';

export function CheckoutSkeleton() {
  return (
    <div
      aria-busy="true"
      aria-label="Loading checkout"
      style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))',
        gap: '1.5rem',
        alignItems: 'start',
      }}
    >
      <div
        style={{
          background: 'var(--background)',
          borderRadius: '16px',
          border: '1px solid var(--neutral-200)',
          padding: '1.5rem',
          display: 'grid',
          gap: '0.85rem',
        }}
      >
        <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'center' }}>
          <div style={{ width: '44px', height: '44px', borderRadius: '12px', background: 'var(--neutral-200)' }} />
          <div style={{ flex: 1, display: 'grid', gap: '0.4rem' }}>
            <div style={{ width: '40%', height: '12px', borderRadius: '6px', background: 'var(--neutral-200)' }} />
            <div style={{ width: '85%', height: '18px', borderRadius: '6px', background: 'var(--neutral-200)' }} />
          </div>
        </div>
        <div style={{ display: 'flex', gap: '0.4rem' }}>
          <div style={{ width: '70px', height: '24px', borderRadius: '999px', background: 'var(--neutral-100)' }} />
          <div style={{ width: '70px', height: '24px', borderRadius: '999px', background: 'var(--neutral-100)' }} />
          <div style={{ width: '90px', height: '24px', borderRadius: '999px', background: 'var(--neutral-100)' }} />
        </div>
        <div style={{ borderTop: '1px solid var(--neutral-200)', paddingTop: '1rem', display: 'flex', justifyContent: 'space-between' }}>
          <div style={{ width: '100px', height: '18px', borderRadius: '6px', background: 'var(--neutral-200)' }} />
          <div style={{ width: '60px', height: '26px', borderRadius: '6px', background: 'var(--neutral-200)' }} />
        </div>
      </div>

      <div
        style={{
          background: 'var(--background)',
          borderRadius: '16px',
          border: '1px solid var(--neutral-200)',
          padding: '1.5rem',
          display: 'grid',
          gap: '1rem',
        }}
      >
        <div style={{ width: '45%', height: '22px', borderRadius: '6px', background: 'var(--neutral-200)' }} />
        <div style={{ width: '80%', height: '14px', borderRadius: '6px', background: 'var(--neutral-100)' }} />
        <div style={{ width: '100%', height: '44px', borderRadius: '10px', background: 'var(--neutral-100)' }} />
        <div style={{ width: '100%', height: '44px', borderRadius: '10px', background: 'var(--neutral-100)' }} />
        <div style={{ width: '100%', height: '48px', borderRadius: '999px', background: 'var(--neutral-200)' }} />
      </div>
    </div>
  );
}

export default CheckoutSkeleton;
