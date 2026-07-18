export interface OpenChapaCheckoutOptions {
  onClosed?: () => void;
}

export function completeInOpener(path: string): boolean {
  if (typeof window === 'undefined') return false;
  if (window.opener && !window.opener.closed) {
    window.opener.location.href = `${window.location.origin}${path}`;
    window.close();
    return true;
  }
  return false;
}

export function openChapaCheckoutWindow(
  checkoutUrl: string,
  options: OpenChapaCheckoutOptions = {}
): { openedInPopup: boolean; close: () => void } {
  const width = 520;
  const height = 720;
  const left = window.screenX + Math.max(0, (window.outerWidth - width) / 2);
  const top = window.screenY + Math.max(0, (window.outerHeight - height) / 2);

  const popup = window.open(
    checkoutUrl,
    'chapa_checkout',
    `popup=yes,width=${width},height=${height},left=${left},top=${top},menubar=no,toolbar=no,location=yes,status=no,scrollbars=yes,resizable=yes`
  );

  if (!popup) {
    return { openedInPopup: false, close: () => {} };
  }

  popup.focus();

  const timer = window.setInterval(() => {
    if (popup.closed) {
      window.clearInterval(timer);
      options.onClosed?.();
    }
  }, 400);

  return {
    openedInPopup: true,
    close: () => {
      window.clearInterval(timer);
      if (!popup.closed) popup.close();
    },
  };
}
