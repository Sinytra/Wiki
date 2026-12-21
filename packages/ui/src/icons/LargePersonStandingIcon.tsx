import { PersonStandingIcon } from 'lucide-react';
import type { ComponentProps } from 'react';

export default function LargePersonStandingIcon(props: ComponentProps<typeof PersonStandingIcon>) {
  return <PersonStandingIcon {...props} viewBox="1 1 20 20" />;
}
