import { X } from "lucide-react";

import { SheetClose, SheetHeader, SheetFooter } from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";

type FormSheetContentProps = {
  children: React.ReactNode;
};

export const FormSheetContent = ({ children }: FormSheetContentProps) => (
  <div className="flex flex-col size-full bg-background">{children}</div>
);

type FormSheetBodyProps = {
  children: React.ReactNode;
};

export const FormSheetBody = ({ children }: FormSheetBodyProps) => (
  <div className="flex-grow overflow-y-auto p-6 sm:p-10">{children}</div>
);

type FormSheetHeaderProps = {
  children: React.ReactNode;
};

export const FormSheetHeader = ({ children }: FormSheetHeaderProps) => (
  <SheetHeader className="shrink-0 flex-row gap-4 justify-between text-left bg-background p-6 border-b">
    {children}
  </SheetHeader>
);

type FormSheetFooterProps = {
  children: React.ReactNode;
};

export const FormSheetFooter = ({ children }: FormSheetFooterProps) => (
  <SheetFooter className="flex items-end justify-end gap-4 bg-background pt-2 border-t">
    <SheetClose asChild>
      <Button
        variant="secondary"
        size="lg"
        className="hidden sm:inline-flex"
      >
        Cancelar
      </Button>
    </SheetClose>
    {children}

  </SheetFooter>
);
