import { ErrorBoundary } from '@/src/components/error-boundary';
import { HeatmapScreen } from '@/src/screens/heatmap-screen';

export default function HeatmapRoute() {
  return (
    <ErrorBoundary feature="HeatmapScreen">
      <HeatmapScreen />
    </ErrorBoundary>
  );
}
