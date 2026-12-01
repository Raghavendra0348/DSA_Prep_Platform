import { Toaster, toast } from 'sonner';
import { ToastContext } from '../../context/ToastContext';

const value = { toast, dismiss: toast.dismiss };

export function ToastProvider({ children }) {
  return (
    <ToastContext.Provider value={value}>
      {children}
      <Toaster
        position="top-right"
        theme="light"
        style={{
          '--normal-bg': 'var(--bg-card)',
          '--normal-border': 'var(--border)',
          '--normal-text': 'var(--text-primary)',
          '--success-bg': 'var(--bg-card)',
          '--success-border': 'color-mix(in srgb, var(--solved) 30%, var(--bg-card))',
          '--success-text': 'var(--solved)',
          '--info-bg': 'var(--bg-card)',
          '--info-border': 'color-mix(in srgb, var(--accent) 30%, var(--bg-card))',
          '--info-text': 'var(--accent-text)',
          '--warning-bg': 'var(--bg-card)',
          '--warning-border': 'color-mix(in srgb, var(--medium) 30%, var(--bg-card))',
          '--warning-text': 'var(--medium)',
          '--error-bg': 'var(--bg-card)',
          '--error-border': 'color-mix(in srgb, var(--hard) 30%, var(--bg-card))',
          '--error-text': 'var(--hard)',
        }}
        richColors
        closeButton
        duration={3500}
        visibleToasts={5}
        offset="calc(72px + env(safe-area-inset-top, 0px))"
        mobileOffset={{ top: 'calc(72px + env(safe-area-inset-top, 0px))', left: 20, right: 20 }}
        toastOptions={{
          style: {
            fontFamily: 'inherit',
            borderRadius: 'var(--radius-md)',
            boxShadow: 'none',
          },
        }}
      />
    </ToastContext.Provider>
  );
}
