import { PlacementSlot } from '@/components/util/placement/PlacementSlot';
import SupportBanner from '@/components/util/placement/SupportBanner';

export default function FooterPlacements() {
  return (
    <>
      <div className="wide-layout:hidden">
        <PlacementSlot
          id="wiki-doc-footer"
          className="my-4 hidden h-[90px] md:block"
          options={{
            delayLoading: true,
            sizes: [
              [970, 90],
              [728, 90],
              [468, 60]
            ],
            mediaQuery: '(min-width: 768px)'
          }}
        />
      </div>
      <PlacementSlot
        id="wiki-doc-footer-mobile"
        className="my-4 h-[250px] md:hidden"
        options={{
          delayLoading: true,
          sizes: [
            [300, 250],
            [320, 100],
            [320, 50]
          ],
          mediaQuery: '(max-width: 767px)'
        }}
        fallback={<SupportBanner />}
      />
    </>
  );
}
