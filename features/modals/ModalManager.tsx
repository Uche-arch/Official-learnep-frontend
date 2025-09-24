import { useEffect, useState } from "react";
import { AnimatePresence } from "framer-motion";
import { BaseModalProps } from "@restart/ui/Modal";
import { modalComponents, ModalPropsMap } from "@/features/modals/ModalComponents";

export type ModalKeys = keyof typeof modalComponents;

type ModalManagerProps<K extends ModalKeys = ModalKeys> = {
  activeModal: K | null;
  onClose: () => void;
  extraProps?: Omit<ModalPropsMap[K], keyof BaseModalProps>;
};

export default function ModalManager<K extends ModalKeys>({
  activeModal,
  extraProps,
  onClose,
}: ModalManagerProps<K>) {
  const [renderedModal, setRenderedModal] = useState<ModalKeys | null>(null);
  
  // Keep last active modal in state until exit finishes
  useEffect(() => {
    if (activeModal) {
      setRenderedModal(activeModal);
    }
  }, [activeModal]);
  
  const ModalComponent = renderedModal
    ? (modalComponents[renderedModal] as React.FC<ModalPropsMap[K]>)
    : null;
  
  const isOpen = Boolean(activeModal && modalComponents[activeModal]);
  
  // Inject base modal props + typed extra props
  const allProps = {
    show: isOpen,
    onClose,
    ...(extraProps ?? {}),
  } as ModalPropsMap[K];
  
  return (
    <AnimatePresence
      mode="wait"
      onExitComplete={() => {
        // fully clear once exit animation completes
        if (!activeModal) setRenderedModal(null);
      }}
    >
      {ModalComponent && (
        <div className="modal-wrapper" key={renderedModal}>
          <div className="modal-content">
            <ModalComponent {...allProps} />
          </div>
        </div>
      )}
    </AnimatePresence>
  );
};
