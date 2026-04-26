import { ErrorBoundary } from '@/src/components/error-boundary';
import { LaunchesScreen } from '@/src/screens/launches-screen';

export default function LaunchesRoute() {
  return (
    <ErrorBoundary feature="LaunchesScreen">
      <LaunchesScreen />
    </ErrorBoundary>
  );
}
