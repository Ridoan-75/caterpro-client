import { cn } from "@/lib/utils";

interface Props {
  eyebrow?: string;
  title: React.ReactNode;
  description?: React.ReactNode;
  align?: "left" | "center";
  className?: string;
  children?: React.ReactNode;
}

export function SectionHeading({ eyebrow, title, description, align = "left", className, children }: Props) {
  return (
    <div
      className={cn(
        "flex flex-col gap-4",
        align === "center" ? "mx-auto max-w-2xl items-center text-center" : "md:flex-row md:items-end md:justify-between",
        className,
      )}
    >
      <div className={cn("space-y-3", align === "center" ? "flex flex-col items-center" : "max-w-2xl")}>
        {eyebrow && <span className="eyebrow">{eyebrow}</span>}
        <h2 className="text-3xl font-medium leading-[1.1] text-ink sm:text-4xl md:text-[2.75rem]">{title}</h2>
        {description && <p className="text-base leading-relaxed text-cocoa md:text-lg">{description}</p>}
      </div>
      {children}
    </div>
  );
}
