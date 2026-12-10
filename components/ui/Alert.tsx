// Aviso (.alert) con icono y título en negritas, como en el prototipo.
import type { ReactNode } from "react";
import { Icon } from "@/components/ui/Icon";
import type { IconName } from "@/lib/nav";

type Variant = "ok" | "err" | "warn" | "info" | "or";

const ICON: Record<Variant, IconName> = {
  ok: "check",
  err: "alert-circle",
  warn: "alert-triangle",
  info: "info",
  or: "eye",
};

type AlertProps = {
  variant: Variant;
  title?: ReactNode;
  children?: ReactNode;
  icon?: IconName;
  className?: string;
};

export function Alert({ variant, title, children, icon, className = "" }: AlertProps) {
  const name = icon ?? ICON[variant];
  return (
    <div className={`alert a-${variant} ${className}`.trim()} role={variant === "err" ? "alert" : "status"}>
      <Icon name={name} size={20} strokeWidth={name === "check" ? 2 : 1.8} />
      <div className="min-w-0 flex-1">
        {title && <b>{title}</b>}
        {children}
      </div>
    </div>
  );
}
