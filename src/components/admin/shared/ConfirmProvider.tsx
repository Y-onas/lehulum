import {

  createContext,

  useCallback,

  useContext,

  useEffect,

  useMemo,

  useRef,

  useState,

  type ReactNode,

} from 'react';

import {

  AlertDialog,

  AlertDialogAction,

  AlertDialogCancel,

  AlertDialogContent,

  AlertDialogDescription,

  AlertDialogFooter,

  AlertDialogHeader,

  AlertDialogTitle,

} from '@/components/ui/alert-dialog';



export type ConfirmOptions = {

  title: string;

  description?: string;

  confirmLabel?: string;

  cancelLabel?: string;

  variant?: 'default' | 'destructive';

};



type ConfirmRequest = ConfirmOptions & {

  resolve: (confirmed: boolean) => void;

};



type ConfirmContextValue = {

  confirm: (options: ConfirmOptions) => Promise<boolean>;

};



const ConfirmContext = createContext<ConfirmContextValue | null>(null);

const DIALOG_CLOSE_MS = 200;



export function ConfirmProvider({ children }: { children: ReactNode }) {

  const [open, setOpen] = useState(false);

  const [visibleRequest, setVisibleRequest] = useState<ConfirmOptions | null>(null);

  const activeRequestRef = useRef<ConfirmRequest | null>(null);

  const clearContentTimerRef = useRef<number | null>(null);



  const scheduleClearContent = useCallback(() => {

    if (clearContentTimerRef.current) {

      clearTimeout(clearContentTimerRef.current);

    }



    clearContentTimerRef.current = window.setTimeout(() => {

      setVisibleRequest(null);

      clearContentTimerRef.current = null;

    }, DIALOG_CLOSE_MS);

  }, []);

  useEffect(() => {
    return () => {
      if (clearContentTimerRef.current) {
        clearTimeout(clearContentTimerRef.current);
      }
    };
  }, []);



  const confirm = useCallback((options: ConfirmOptions) => {

    return new Promise<boolean>((resolve) => {

      activeRequestRef.current?.resolve(false);



      if (clearContentTimerRef.current) {

        clearTimeout(clearContentTimerRef.current);

        clearContentTimerRef.current = null;

      }



      activeRequestRef.current = { ...options, resolve };

      setVisibleRequest(options);

      setOpen(true);

    });

  }, []);



  const settle = useCallback(

    (confirmed: boolean) => {

      const active = activeRequestRef.current;

      if (!active) return;



      active.resolve(confirmed);

      activeRequestRef.current = null;

      setOpen(false);

      scheduleClearContent();

    },

    [scheduleClearContent]

  );



  const handleOpenChange = useCallback(

    (nextOpen: boolean) => {

      if (nextOpen) {

        setOpen(true);

        return;

      }



      if (activeRequestRef.current) {

        activeRequestRef.current.resolve(false);

        activeRequestRef.current = null;

      }



      setOpen(false);

      scheduleClearContent();

    },

    [scheduleClearContent]

  );



  const value = useMemo(() => ({ confirm }), [confirm]);



  const isDestructive = visibleRequest?.variant === 'destructive';



  return (

    <ConfirmContext.Provider value={value}>

      {children}

      <AlertDialog open={open} onOpenChange={handleOpenChange}>

        {visibleRequest && (

          <AlertDialogContent
            {...(!visibleRequest.description ? { 'aria-describedby': undefined } : {})}
          >

            <AlertDialogHeader>

              <AlertDialogTitle>{visibleRequest.title}</AlertDialogTitle>

              {visibleRequest.description && (

                <AlertDialogDescription>{visibleRequest.description}</AlertDialogDescription>

              )}

            </AlertDialogHeader>

            <AlertDialogFooter>

              <AlertDialogCancel onClick={() => settle(false)}>

                {visibleRequest.cancelLabel || 'Cancel'}

              </AlertDialogCancel>

              <AlertDialogAction

                onClick={() => settle(true)}

                className={

                  isDestructive

                    ? 'bg-red-600 hover:bg-red-700 focus:ring-red-600'

                    : 'bg-brand-yellow hover:bg-[#E0B000] text-brand-black'

                }

              >

                {visibleRequest.confirmLabel || 'Continue'}

              </AlertDialogAction>

            </AlertDialogFooter>

          </AlertDialogContent>

        )}

      </AlertDialog>

    </ConfirmContext.Provider>

  );

}



export function useConfirm() {

  const context = useContext(ConfirmContext);

  if (!context) {

    throw new Error('useConfirm must be used within ConfirmProvider');

  }

  return context.confirm;

}


