let cachedSupportsDisplayTransition: boolean | undefined;

export function canTransitionDisplay(): boolean {
  if (cachedSupportsDisplayTransition !== undefined) return cachedSupportsDisplayTransition;
  if (typeof window === 'undefined' || !window.CSS?.supports?.('transition-behavior', 'allow-discrete') || !document.body) {
    return false;
  }
  const probe = document.createElement('div');
  probe.style.cssText = 'transition: display 1s allow-discrete !important; display: block;';
  document.body.appendChild(probe);
  getComputedStyle(probe).display;
  probe.style.display = 'none';
  cachedSupportsDisplayTransition = getComputedStyle(probe).display === 'block';
  probe.remove();
  return cachedSupportsDisplayTransition;
}

export function supportsTopLayerExit(): boolean {
  return typeof window !== 'undefined' && Boolean(window.CSS?.supports?.('overlay', 'auto')) && canTransitionDisplay();
}

export async function closeDialogSmoothly(dialog: HTMLDialogElement, onAfterClose?: () => void): Promise<void> {
  if (!dialog.open) return;

  if (!supportsTopLayerExit()) {
    dialog.setAttribute('data-closing', '');
    const animations = dialog.getAnimations({ subtree: true });
    if (animations.length > 0) {
      await Promise.race([
        Promise.allSettled(animations.map((a) => a.finished)),
        new Promise((r) => setTimeout(r, 400)),
      ]);
    }
    if (!dialog.hasAttribute('data-closing')) return;
    dialog.removeAttribute('data-closing');
  }

  dialog.close();
  onAfterClose?.();
}

export function wireDialogDismiss(dialog: HTMLDialogElement, innerPanel: HTMLElement): void {
  // Light-dismiss click outside the sheet panel (works across all browsers including Safari without closedby)
  dialog.addEventListener('click', (event) => {
    const target = event.target as Node | null;
    if (target && !innerPanel.contains(target)) {
      event.preventDefault();
      closeDialogSmoothly(dialog);
    }
  });

  // Smooth exit on Escape key cancel
  dialog.addEventListener('cancel', (event) => {
    if (event.cancelable) {
      event.preventDefault();
      closeDialogSmoothly(dialog);
    }
  });
}
