interface Window {
  plausible?: ((
    event: string,
    options?: { props?: Record<string, string> },
  ) => void) & {
    q?: unknown[][];
    o?: Record<string, unknown>;
    init?: (options?: Record<string, unknown>) => void;
  };
  turnstile?: {
    render: (el: HTMLElement, opts: Record<string, unknown>) => string;
    remove: (id: string) => void;
    reset: (id: string) => void;
  };
}
