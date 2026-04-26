import { ErrorBoundary } from '@/src/components/error-boundary';
import { LaunchDetailsScreen } from '@/src/screens/launch-details-screen';

export default function LaunchDetailsRoute() {
  return (
    <ErrorBoundary feature="LaunchDetailsScreen">
      <LaunchDetailsScreen />
    </ErrorBoundary>
  );
}
