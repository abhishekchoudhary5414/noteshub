'use client';

import ui from './AdminUI.module.css';

export function TableSkeleton({ rows = 6, cols = 5 }: { rows?: number; cols?: number }) {
  return (
    <div className={ui.tableWrap}>
      <table className={ui.table}>
        <tbody>
          {Array.from({ length: rows }).map((_, r) => (
            <tr key={r}>
              {Array.from({ length: cols }).map((__, c) => (
                <td key={c}>
                  <div className={ui.skeletonBar} />
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export function DashboardSkeleton() {
  return (
    <>
      <div className={ui.statsGrid}>
        {Array.from({ length: 6 }).map((_, i) => (
          <div key={i} className={ui.statCard}>
            <div className={ui.skeletonBar} style={{ width: '55%', height: '12px' }} />
            <div className={ui.skeletonBar} style={{ width: '40%', height: '26px', margin: '0.35rem 0' }} />
            <div className={ui.skeletonBar} style={{ width: '70%', height: '10px' }} />
          </div>
        ))}
      </div>
      <div className={ui.chartsGrid}>
        {Array.from({ length: 2 }).map((_, i) => (
          <div key={i} className={ui.card}>
            <div className={ui.skeletonBar} style={{ width: '45%', height: '16px', marginBottom: '1rem' }} />
            <div className={ui.skeletonBar} style={{ width: '100%', height: '220px', borderRadius: '10px' }} />
          </div>
        ))}
      </div>
    </>
  );
}
