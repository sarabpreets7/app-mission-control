import { ErrorBoundary } from '@/src/components/error-boundary';
import { BookmarksScreen } from '@/src/screens/bookmarks-screen';

export default function BookmarksRoute() {
  return (
    <ErrorBoundary feature="BookmarksScreen">
      <BookmarksScreen />
    </ErrorBoundary>
  );
}
