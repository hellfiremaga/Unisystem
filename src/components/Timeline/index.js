// src/components/Timeline/index.js
import React from 'react';
import styles from './styles.module.css';

function getMonthTicks(startDate, endDate) {
  const ticks = [];
  let cursor = new Date(startDate.getFullYear(), startDate.getMonth(), 1);
  if (cursor < startDate) {
    cursor = new Date(startDate.getFullYear(), startDate.getMonth() + 1, 1);
  }
  while (cursor <= endDate) {
    ticks.push(new Date(cursor));
    cursor = new Date(cursor.getFullYear(), cursor.getMonth() + 1, 1);
  }
  return ticks;
}

function pct(date, startDate, total) {
  return Math.min(100, Math.max(0, ((date - startDate) / total) * 100));
}

const fullDate = (d) =>
  d.toLocaleDateString('fr-FR', { day: '2-digit', month: '2-digit', year: 'numeric' });

export default function Timeline({ start, end, label, periods = [], customTicks = [] }) {
  const startDate = new Date(start);
  const endDate = new Date(end);
  const today = new Date();

  const total = endDate - startDate;
  const elapsed = today - startDate;
  const percent = Math.min(100, Math.max(0, (elapsed / total) * 100));

  const ticks = getMonthTicks(startDate, endDate);

  return (
    <div className={styles.timelineWrapper}>
      {label && <div className={styles.label}>{label}</div>}

      <div className={styles.track}>
        <div className={styles.progress} style={{ width: `${percent}%` }} />

        {periods.map((p, i) => {
          const pStart = new Date(p.start);
          const pEnd = new Date(p.end);
          const left = pct(pStart, startDate, total);
          const width = pct(pEnd, startDate, total) - left;
          return (
            <div
              key={i}
              className={p.muted ? styles.periodMuted : styles.period}
              style={{
                left: `${left}%`,
                width: `${width}%`,
                ...(p.color && !p.muted ? { background: p.color } : {}),
              }}
              title={p.label || ''}
            />
          );
        })}

        {ticks.map((tickDate) => {
          const tickPercent = pct(tickDate, startDate, total);
          return (
            <div key={tickDate.toISOString()} className={styles.tick} style={{ left: `${tickPercent}%` }}>
              <span className={styles.tickLabel}>
                {tickDate.toLocaleDateString('fr-FR', { month: 'short' })}
              </span>
            </div>
          );
        })}

        {customTicks.map((ct, i) => {
          const ctDate = new Date(ct.date);
          const ctPercent = pct(ctDate, startDate, total);
          return (
            <div key={i} className={styles.customTick} style={{ left: `${ctPercent}%` }}>
              <span className={styles.customTickMarker} />
              <span className={styles.customTickLabel}>{ct.label}</span>
            </div>
          );
        })}

        <div className={styles.today} style={{ left: `${percent}%` }}>
          <span className={styles.todayLabel}>
            {today.toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' })}
          </span>
        </div>
      </div>

      {periods.length > 0 && (
        <div className={styles.periodLabels}>
          {periods.map((p, i) => {
            const pStart = new Date(p.start);
            const pEnd = new Date(p.end);
            const left = pct(pStart, startDate, total);
            const width = pct(pEnd, startDate, total) - left;
            const center = left + width / 2;
            const color = p.muted
              ? 'var(--ifm-color-emphasis-600)'
              : p.color || 'var(--ifm-color-primary-darker)';
            return (
              <span
                key={i}
                className={styles.periodLabel}
                style={{ left: `${center}%`, color }}
              >
                {p.label}
              </span>
            );
          })}
        </div>
      )}

      <div className={styles.dates}>
        <span>{fullDate(startDate)}</span>
        <span>{fullDate(endDate)}</span>
      </div>
    </div>
  );
}