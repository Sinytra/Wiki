import { ChevronRightIcon } from 'lucide-react';
import { WikiSearchResult } from '@/lib/service/search';

export default function SearchResultTitle({ result }: { result: WikiSearchResult }) {
  if (!result.matched_heading) {
    return <span>{result.title}</span>;
  }

  return (
    <span className="flex flex-row items-center gap-1 whitespace-nowrap">
      <span className="shrink-0 text-secondary">{result.title}</span>
      <ChevronRightIcon className="size-3.5 shrink-0 text-tertiary" />
      <span className="truncate">{result.matched_heading}</span>
    </span>
  );
}
