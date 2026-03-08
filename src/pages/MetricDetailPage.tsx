import { useParams, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowLeft, Gauge, Thermometer, Battery, Fuel } from 'lucide-react';
import AnimatedChart from '@/components/AnimatedChart';
import { VehicleData, VehicleHistory } from '@/hooks/useVehicleData';

interface MetricDetailPageProps {
  data: VehicleData;
  history: VehicleHistory;
}

const metricConfig: Record<string, { label: string; unit: string; color: string; icon: any; key: keyof VehicleHistory & string }> = {
  speed: { label: 'Speed', unit: ' km/h', color: 'hsl(199, 89%, 48%)', icon: Gauge, key: 'speed' },
  temperature: { label: 'Temperature', unit: ' °C', color: 'hsl(38, 92%, 50%)', icon: Thermometer, key: 'temperature' },
  battery: { label: 'Battery', unit: ' %', color: 'hsl(160, 84%, 39%)', icon: Battery, key: 'battery' },
  fuel: { label: 'Fuel', unit: ' %', color: 'hsl(199, 89%, 48%)', icon: Fuel, key: 'speed' },
};

const MetricDetailPage = ({ data, history }: MetricDetailPageProps) => {
  const { metric } = useParams<{ metric: string }>();
  const navigate = useNavigate();
  const config = metricConfig[metric || 'speed'];

  if (!config) return null;

  const historyKey = config.key as 'speed' | 'temperature' | 'battery';
  const values = history[historyKey] || [];
  const chartData = values.map((v, i) => ({
    name: history.timestamps[i] || '',
    value: v,
  }));

  const currentValue = metric === 'fuel' ? Math.round(data.fuel) : data[metric as keyof VehicleData] as number;
  const Icon = config.icon;

  return (
    <div className="min-h-screen pb-24 px-4 pt-6">
      <motion.div
        initial={{ opacity: 0, x: -20 }}
        animate={{ opacity: 1, x: 0 }}
        className="flex items-center gap-3 mb-8"
      >
        <button onClick={() => navigate('/dashboard')} className="p-2 rounded-lg bg-secondary">
          <ArrowLeft className="w-5 h-5 text-foreground" />
        </button>
        <div>
          <h1 className="font-display text-lg font-bold text-foreground">{config.label.toUpperCase()}</h1>
          <p className="text-xs text-muted-foreground">Detailed metrics view</p>
        </div>
      </motion.div>

      {/* Big value */}
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.5 }}
        className="glass-card p-8 text-center mb-6"
      >
        <Icon className="w-8 h-8 text-primary mx-auto mb-3" />
        <motion.span
          key={currentValue}
          initial={{ scale: 1.3, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          className="text-6xl font-display font-bold text-primary text-glow block"
        >
          {typeof currentValue === 'number' ? currentValue : 0}
        </motion.span>
        <span className="text-muted-foreground text-sm">{config.unit.trim()}</span>
      </motion.div>

      {/* Chart */}
      <AnimatedChart
        data={chartData}
        color={config.color}
        title={`${config.label} History`}
        unit={config.unit}
        gradientId={`${metric}Gradient`}
      />

      {/* Stats */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3 }}
        className="grid grid-cols-3 gap-3 mt-6"
      >
        {[
          { label: 'MIN', value: values.length ? Math.min(...values) : 0 },
          { label: 'AVG', value: values.length ? Math.round(values.reduce((a, b) => a + b, 0) / values.length) : 0 },
          { label: 'MAX', value: values.length ? Math.max(...values) : 0 },
        ].map((stat) => (
          <div key={stat.label} className="glass-card p-4 text-center">
            <p className="text-xs text-muted-foreground mb-1">{stat.label}</p>
            <p className="text-xl font-display font-bold text-foreground">{stat.value}</p>
          </div>
        ))}
      </motion.div>
    </div>
  );
};

export default MetricDetailPage;
