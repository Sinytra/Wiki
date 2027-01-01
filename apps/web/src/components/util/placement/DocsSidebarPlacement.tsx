import { PlacementSlot } from '@/components/util/placement/PlacementSlot';
import SupportBanner from '@/components/util/placement/SupportBanner';

export default function DocsSidebarPlacement() {
  return (
    <PlacementSlot
      id="docs-side-right-desktop"
      className="mx-auto mt-auto hidden shrink-0 wide-layout:block"
      width={300}
      height={250}
      options={{
        delayLoading: true,
        mediaQuery: '(min-width: 1536px)'
      }}
      fallback={<SupportBanner shift />}
    />
  );
}
