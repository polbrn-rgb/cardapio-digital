import type { SVGProps } from "react";

type Props = SVGProps<SVGSVGElement>;

function Base({ children, ...props }: Props) {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor"
      strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" {...props}>
      {children}
    </svg>
  );
}

export const IconeMais = (p: Props) => <Base strokeWidth={2.5} {...p}><path d="M12 5v14M5 12h14" /></Base>;
export const IconeBusca = (p: Props) => <Base strokeWidth={2} {...p}><circle cx="11" cy="11" r="7" /><path d="m20 20-3.5-3.5" /></Base>;
export const IconeSino = (p: Props) => <Base {...p}><path d="M6 16V11a6 6 0 0 1 12 0v5l2 2H4z" /><path d="M10 21h4" /></Base>;
export const IconeConta = (p: Props) => <Base {...p}><path d="M6 3h12v18l-3-2-3 2-3-2-3 2z" /><path d="M9 8h6M9 12h6" /></Base>;
export const IconePrato = (p: Props) => <Base strokeWidth={1.4} {...p}><circle cx="12" cy="12" r="8" /><circle cx="12" cy="12" r="4.5" /></Base>;
