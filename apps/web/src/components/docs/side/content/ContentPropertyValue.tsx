import { ProjectContext } from '@repo/shared/types/service';
import Asset from '@/components/docs/shared/asset/Asset';
import { useTranslations } from 'next-intl';
import { getVanillaWikiLink } from '@repo/shared/gameContent';
import { NavLink } from '@/components/navigation/link/NavLink';
import { PropertyValue, ResolvedItemProperty } from '@/lib/project/game/properties';
import type { ReactNode } from 'react';
import { cn } from '@repo/ui/lib/utils';
import { getItemLink } from '@/lib/project/game/itemLink';

export type PropertyType =
  'literal' | 'code_literal' | 'i18n_literal' | 'weighted_flag' | 'bool' | 'item' | 'damage' | 'hunger';

export interface ItemProperty {
  type: PropertyType;
  link?: string;
}

export const SUPPORTED_PROPERTIES: { [key: string]: ItemProperty | PropertyType } = {
  // Wiki
  id: 'code_literal',
  type: 'i18n_literal',
  // Blocks
  stack_size: 'weighted_flag',
  required_tool: 'item',
  blast_resistance: {
    type: 'literal',
    link: getVanillaWikiLink('Explosion#Blast_resistance')
  },
  hardness: {
    type: 'literal',
    link: getVanillaWikiLink('Breaking#Blocks_by_hardness')
  },
  flammable: {
    type: 'bool',
    link: getVanillaWikiLink('Fire#Flammable_blocks')
  },
  // Items
  /// Generic
  rarity: { type: 'i18n_literal', link: getVanillaWikiLink('Rarity') },
  /// Tools
  durability: { type: 'literal', link: getVanillaWikiLink('Durability') },
  mining_speed: {
    type: 'literal',
    link: getVanillaWikiLink('Breaking#Mining_efficiency')
  },
  attack_damage: {
    type: 'damage',
    link: getVanillaWikiLink('Damage#Dealing_damage')
  },
  attack_speed: {
    type: 'literal',
    link: getVanillaWikiLink('Melee_attack#Attack_cooldown')
  },
  enchantability: {
    type: 'literal',
    link: getVanillaWikiLink('Enchanting_mechanics#Enchantability')
  },
  /// Food
  nutrition: { type: 'hunger', link: getVanillaWikiLink('Food') }
};

function RenderedValue({ value }: { value: string | string[] }) {
  if (!Array.isArray(value)) {
    return value;
  }

  return (
    <ul className="list-none">
      {value.map((v) => (
        <li key={v}>{v}</li>
      ))}
    </ul>
  );
}

async function ItemValue({ id, ctx }: { id: string; ctx: ProjectContext }) {
  const link = await getItemLink(id, ctx);
  const asset = <Asset itemSize location={id} ctx={ctx} />;

  return link ? <NavLink href={link}>{asset}</NavLink> : asset;
}

function RenderedProperty({
  name,
  type,
  value,
  ctx
}: {
  name: string;
  type: PropertyType;
  value: PropertyValue;
  ctx: ProjectContext;
}) {
  const t = useTranslations('ContentProperties');

  if (type === 'weighted_flag' && typeof value === 'number' && !Number.isNaN(value)) {
    return value > 0 ? t('weighted_flag.true', { count: value }) : t('weighted_flag.false');
  }

  if (type === 'bool') {
    return value ? t('bool.true') : t('bool.false');
  }

  if (type === 'item' && typeof value === 'string') {
    return <ItemValue id={value} ctx={ctx} />;
  }

  if (type === 'damage' && typeof value === 'number' && Number.isInteger(value) && value >= 0) {
    const visual = Array(Math.floor(value / 2))
      .fill(0)
      .map((_, i) => (
        <Asset
          key={i}
          ctx={ctx}
          location="icon/heart"
          alt={'\u2764\uFE0F'}
          wrapper={{ className: 'inline-block' }}
          width={9}
          height={9}
        />
      ));
    if (value % 2 == 1) {
      visual.push(
        <Asset
          key="half"
          ctx={ctx}
          location="icon/half_heart"
          alt={'\u{1F494}'}
          wrapper={{ className: 'inline-block' }}
          width={9}
          height={9}
        />
      );
    }
    return visual.length < 1 ? (
      value
    ) : (
      <span>
        {value} (<span>{visual}</span>)
      </span>
    );
  }

  if (type === 'hunger' && typeof value === 'number' && Number.isInteger(value) && value >= 0) {
    const visual = Array(Math.floor(value / 2))
      .fill(0)
      .map((_, i) => (
        <Asset
          key={i}
          ctx={ctx}
          location="icon/hunger"
          alt={'\u{1F357}'}
          wrapper={{ className: 'inline-block' }}
          width={9}
          height={9}
        />
      ));
    if (value % 2 == 1) {
      visual.push(
        <Asset
          alt={'\u{1F356}'}
          key="half"
          ctx={ctx}
          location="icon/half_hunger"
          wrapper={{ className: 'inline-block' }}
          width={9}
          height={9}
        />
      );
    }
    return visual.length < 1 ? (
      value
    ) : (
      <span className="whitespace-nowrap">
        {value} (<span className="whitespace-nowrap">{visual}</span>)
      </span>
    );
  }

  if (type === 'i18n_literal') {
    const key = `${name}.${String(value)}`;
    // @ts-expect-error dynamic key
    return t.has(key) ? t(key) : t(`${name}.unknown`);
  }

  if (type === 'code_literal' && (typeof value === 'string' || Array.isArray(value))) {
    return (
      <span className="font-mono text-xs break-all">
        <RenderedValue value={value as string | string[]} />
      </span>
    );
  }

  // Format numbers
  if (typeof value === 'number' && !Number.isNaN(value)) {
    const decimals = Math.abs((value * 100) % 1);
    return decimals > 0 ? value.toFixed(2) : value;
  }

  return value as ReactNode;
}

export function RenderedResolvedProperty({
  name,
  type,
  property,
  ctx
}: {
  name: string;
  type: PropertyType;
  property: ResolvedItemProperty;
  ctx: ProjectContext;
}) {
  if (property.type === 'single') {
    return <RenderedProperty name={name} type={type} value={property.value} ctx={ctx} />;
  }

  return (
    <ul className="m-0 flex list-none flex-col gap-1 p-0">
      {property.value.map((group, i) => (
        <li key={i} className="flex items-center gap-2">
          <span
            className={cn('flex max-w-[75%] flex-wrap items-center gap-0.5', group.items.length === 1 && 'min-w-fit')}
          >
            {group.items.map((item) => (
              <Asset key={item} location={item} ctx={ctx} width={16} height={16} />
            ))}
          </span>
          <span>
            <RenderedProperty name={name} type={type} value={group.value} ctx={ctx} />
          </span>
        </li>
      ))}
    </ul>
  );
}
