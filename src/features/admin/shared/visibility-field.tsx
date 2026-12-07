import { Switch } from "@/src/components/ui/switch";
import { cn } from "@/src/lib/utils";

type Props = {
  id: string;
  hidden: boolean;
  onHiddenChange: (hidden: boolean) => void;
  disabled?: boolean;
  className?: string;
};

export default function VisibilityField({
  id,
  hidden,
  onHiddenChange,
  disabled,
  className,
}: Props) {
  return (
    <div
      className={cn(
        "flex items-center justify-between gap-6 border-t border-white/10 pt-6",
        className
      )}
    >
      <div className="space-y-1.5">
        <label htmlFor={id} className="block text-base leading-none text-white">
          Show on site
        </label>
        <p className="font-mono text-xs text-white/40">
          {hidden ? "Hidden from visitors" : "Visible to visitors"}
        </p>
      </div>
      <Switch
        id={id}
        checked={!hidden}
        onCheckedChange={(checked) => onHiddenChange(!checked)}
        disabled={disabled}
      />
    </div>
  );
}
