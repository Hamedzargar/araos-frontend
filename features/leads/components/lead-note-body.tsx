import { Fragment } from "react";
import { cn } from "@/lib/utils";

/**
 * sady: نمایش متن یادداشت؛ در خطوطی که با «این بود:» تمام می‌شوند
 * مقدار بعد از دونقطه (جواب) بولد نمایش داده می‌شود.
 */
export function LeadNoteBody({
  body,
  className,
}: {
  body: string;
  className?: string;
}) {
  const lines = body.split("\n");

  return (
    <p className={cn("whitespace-pre-wrap", className)}>
      {lines.map((line, index) => {
        const colonIndex = line.indexOf(":");
        const label =
          colonIndex >= 0 ? line.slice(0, colonIndex) : "";
        const isAnswerLine = /این بود\s*$/.test(label);

        return (
          <Fragment key={index}>
            {isAnswerLine ? (
              <>
                {line.slice(0, colonIndex + 1)}{" "}
                <strong className="font-bold text-gray-900">
                  {line.slice(colonIndex + 1).trim()}
                </strong>
              </>
            ) : (
              line
            )}
            {index < lines.length - 1 ? "\n" : null}
          </Fragment>
        );
      })}
    </p>
  );
}
