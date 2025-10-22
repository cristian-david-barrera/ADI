import type { BoletaStats as BoletaStatsType } from '../../types/boleta';
import styles from './BoletaStats.module.css';

interface BoletaStatsProps {
  stats: BoletaStatsType;
}

export function BoletaStats({ stats }: BoletaStatsProps) {
  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('es-AR', {
      style: 'currency',
      currency: 'ARS'
    }).format(amount);
  };

  const getPercentage = (value: number, total: number) => {
    if (total === 0) return 0;
    return Math.round((value / total) * 100);
  };

  return (
    <div className={styles.container}>
      <div className={styles.header}>
        <h2>📊 Estadísticas de Boletas</h2>
        <p>Resumen general del sistema</p>
      </div>

      <div className={styles.statsGrid}>
        {/* Total de boletas */}
        <div className={`${styles.statCard} ${styles.total}`}>
          <div className={styles.statIcon}>📄</div>
          <div className={styles.statContent}>
            <div className={styles.statValue}>{stats.total}</div>
            <div className={styles.statLabel}>Total de Boletas</div>
          </div>
        </div>

        {/* Pendientes */}
        <div className={`${styles.statCard} ${styles.pending}`}>
          <div className={styles.statIcon}>⏳</div>
          <div className={styles.statContent}>
            <div className={styles.statValue}>{stats.pendientes}</div>
            <div className={styles.statLabel}>Pendientes</div>
            <div className={styles.statPercentage}>
              {getPercentage(stats.pendientes, stats.total)}%
            </div>
          </div>
        </div>

        {/* Pagadas */}
        <div className={`${styles.statCard} ${styles.paid}`}>
          <div className={styles.statIcon}>✅</div>
          <div className={styles.statContent}>
            <div className={styles.statValue}>{stats.pagadas}</div>
            <div className={styles.statLabel}>Pagadas</div>
            <div className={styles.statPercentage}>
              {getPercentage(stats.pagadas, stats.total)}%
            </div>
          </div>
        </div>

        {/* Vencidas */}
        <div className={`${styles.statCard} ${styles.expired}`}>
          <div className={styles.statIcon}>⚠️</div>
          <div className={styles.statContent}>
            <div className={styles.statValue}>{stats.vencidas}</div>
            <div className={styles.statLabel}>Vencidas</div>
            <div className={styles.statPercentage}>
              {getPercentage(stats.vencidas, stats.total)}%
            </div>
          </div>
        </div>

        {/* Anuladas */}
        <div className={`${styles.statCard} ${styles.cancelled}`}>
          <div className={styles.statIcon}>❌</div>
          <div className={styles.statContent}>
            <div className={styles.statValue}>{stats.anuladas}</div>
            <div className={styles.statLabel}>Anuladas</div>
            <div className={styles.statPercentage}>
              {getPercentage(stats.anuladas, stats.total)}%
            </div>
          </div>
        </div>
      </div>

      {/* Montos */}
      <div className={styles.amountsSection}>
        <div className={styles.amountCard}>
          <div className={styles.amountIcon}>💰</div>
          <div className={styles.amountContent}>
            <div className={styles.amountValue}>
              {formatCurrency(stats.monto_total_pendiente)}
            </div>
            <div className={styles.amountLabel}>Monto Total Pendiente</div>
            <div className={styles.amountSubtext}>
              {stats.pendientes} boletas pendientes
            </div>
          </div>
        </div>

        <div className={styles.amountCard}>
          <div className={styles.amountIcon}>💳</div>
          <div className={styles.amountContent}>
            <div className={styles.amountValue}>
              {formatCurrency(stats.monto_total_pagado)}
            </div>
            <div className={styles.amountLabel}>Monto Total Pagado</div>
            <div className={styles.amountSubtext}>
              {stats.pagadas} boletas pagadas
            </div>
          </div>
        </div>
      </div>

      {/* Resumen de efectividad */}
      <div className={styles.summarySection}>
        <div className={styles.summaryCard}>
          <h3>📈 Efectividad de Cobro</h3>
          <div className={styles.effectivenessBar}>
            <div 
              className={styles.effectivenessFill}
              style={{ 
                width: `${getPercentage(stats.pagadas, stats.total)}%` 
              }}
            ></div>
          </div>
          <p className={styles.effectivenessText}>
            {getPercentage(stats.pagadas, stats.total)}% de las boletas han sido pagadas
          </p>
        </div>
      </div>
    </div>
  );
}
