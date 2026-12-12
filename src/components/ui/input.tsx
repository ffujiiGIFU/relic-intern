import * as React from "react";
import { cn } from "@/lib/utils";

export const Input = React.forwardRef<HTMLInputElement, React.InputHTMLAttributes<HTMLInputElement>>(
  ({ className, ...props }, ref) => (
    <input
      ref={ref}
      className={cn(
        "min-h-12 w-full rounded-2xl border-2 border-line bg-white px-4 text-[17px] outline-none focus:border-brand",
        className,
      )}
      {...props}
    />
  ),
);
Input.displayName = "Input";
