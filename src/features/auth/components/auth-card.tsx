import type { ReactNode } from "react";

type Props = {
  title: string;
  description?: ReactNode;
  children: ReactNode;
};

export default function AuthCard({ title, description, children }: Props) {
  return (
    <div className="dark w-full max-w-md px-6">
      <div className="space-y-10">
        <div className="space-y-4">
          <p className="font-mono text-sm text-white/40">
            nevo <span className="text-white/25">/</span> admin
          </p>
          <h1 className="font-anton text-6xl leading-[0.9] uppercase sm:text-7xl">{title}</h1>
          {description && <p className="text-white/60">{description}</p>}
        </div>
        {children}
      </div>
    </div>
  );
}
