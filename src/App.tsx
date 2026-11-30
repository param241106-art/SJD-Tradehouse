import { Suspense, lazy, type ComponentType } from "react";
import { Layout } from "@/components/Layout";
import { HomePage } from "@/pages/HomePage";
import { currentPath } from "@/lib/site";
import { useHead } from "@/lib/head";

const InnerPage = lazy(() => import("@/pages/RoutePage"));
let LoadedInnerPage: ComponentType<{ path: string }> | undefined;

// Preserve the prerendered page while its route code loads. Rendering the
// fallback first would collapse the document and create a layout shift.
export async function preloadCurrentRoute() {
  if (currentPath() !== "/") {
    LoadedInnerPage = (await import("@/pages/RoutePage")).default;
  }
}

export default function App() {
  const path = currentPath();
  useHead(path);
  return (
    <Layout path={path}>
      {path === "/" ? (
        <HomePage />
      ) : LoadedInnerPage ? (
        <LoadedInnerPage path={path} />
      ) : (
        <Suspense
          fallback={
            <div className="container section" aria-live="polite">
              Loading…
            </div>
          }
        >
          <InnerPage path={path} />
        </Suspense>
      )}
    </Layout>
  );
}
