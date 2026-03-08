import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import AnimatedChart from '@/components/AnimatedChart';
import { VehicleHistory } from '@/hooks/useVehicleData';

interface AnalyticsPageProps {
  history: VehicleHistory;
}

const tabs = ['Speed', 'Temperature', 'Battery', 'Fuel', 'Acceleration'] as const;
type Tab = typeof tabs[number];

const tabConfig: Record<Tab, { key: keyof VehicleHistory; color: string; unit: string }> = {
  Speed: { key: 'speed', color: 'hsl(199, 89%, 48%)', unit: ' km/h' },
  Temperature: { key: 'temperature', color: 'hsl(38, 92%, 50%)', unit: ' °C' },
  Battery: { key: 'battery', color: 'hsl(160, 84%, 39%)', unit: ' %' },
  Fuel: { key: 'fuel', color: 'hsl(199, 89%, 48%)', unit: ' %' },
  Acceleration: { key: 'acceleration', color: 'hsl(0, 72%, 51%)', unit: ' m/s²' },
};

const AnalyticsPage = ({ history }: AnalyticsPageProps) => {
  const [activeTab, setActiveTab] = useState<Tab>('Speed');
  const config = tabConfig[activeTab];
  const values = history[config.key] as number[];
  const chartData = values.map((v, i) => ({ name: history.timestamps[i] || '', value: Math.round(v * 100) / 100 }));

  return (
    <div className="min-h-screen pb-24 px-4 pt-6">
      <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} className="mb-6">
        <h1 className="font-display text-lg font-bold text-foreground">ANALYTICS</h1>
        <p className="text-xs text-muted-foreground mt-1">Last {values.length} data points</p>
      </motion.div>

      {/* Tabs - scrollable */}
      <div className="flex gap-2 mb-6 overflow-x-auto pb-1 scrollbar-hide">
        {tabs.map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`relative px-4 py-2 rounded-lg text-xs font-display font-semibold transition-colors whitespace-nowrap ${
              activeTab === tab ? 'text-primary-foreground' : 'text-muted-foreground bg-secondary'
            }`}
          >
            {activeTab === tab && (
              <motion.div
                layoutId="analytics-tab"
                className="absolute inset-0 rounded-lg bg-primary glow-primary"
                transition={{ type: 'spring', damping: 25 }}
              />
            )}
            <span className="relative z-10">{tab}</span>
          </button>
        ))}
      </div>

      <AnimatePresence mode="wait">
        <motion.div
          key={activeTab}
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -20 }}
          transition={{ duration: 0.3 }}
        >
          <AnimatedChart
            data={chartData}
            color={config.color}
            title={`${activeTab} Trend`}
            unit={config.unit}
            gradientId={`analytics-${activeTab}`}
          />
        </motion.div>
      </AnimatePresence>

      {/* Summary Stats */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3 }}
        className="grid grid-cols-2 gap-4 mt-6"
      >
        {[
          { label: 'Data Points', value: values.length },
          { label: 'Current', value: Math.round((values[values.length - 1] || 0) * 100) / 100 },
          { label: 'Average', value: values.length ? Math.round(values.reduce((a, b) => a + b, 0) / values.length * 100) / 100 : 0 },
          { label: 'Peak', value: values.length ? Math.round(Math.max(...values) * 100) / 100 : 0 },
        ].map((stat, i) => (
          <motion.div
            key={stat.label}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 + i * 0.1 }}
            className="glass-card p-4"
          >
            <p className="text-xs text-muted-foreground">{stat.label}</p>
            <motion.p
              key={stat.value}
              initial={{ scale: 1.1, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              className="text-2xl font-display font-bold text-foreground mt-1"
            >
              {stat.value}
            </motion.p>
          </motion.div>
        ))}
      </motion.div>
    </div>
  );
};

export default AnalyticsPage;
