import { ComponentPropsWithoutRef } from 'react';
import { ProjectContext } from '@repo/shared/types/service';
import Asset from '@/components/docs/shared/asset/Asset';
import { zoomable } from '@/components/docs/shared/zoom/zoomable';

type ImgProps = ComponentPropsWithoutRef<'img'> & { ctx: ProjectContext };

const NON_ZOOMABLE_CLASS = 'img-item';

export default function ExtendedImg(ctx: ProjectContext, props: Omit<ImgProps, 'ctx'>) {
  return BoundExtendedImg({ ...props, ctx });
}

function BoundExtendedImg({ ctx, ...props }: ImgProps) {
  const enableZoom = !props.className?.split(' ').includes(NON_ZOOMABLE_CLASS);

  if (props.src && typeof props.src === 'string' && props.src.startsWith('@')) {
    const { src, ...rest } = props;
    const location = src.substring(1);
    return <Asset {...rest} {...(enableZoom ? zoomable(location) : {})} ctx={ctx} location={location} />;
  }

  return <img {...props} {...(enableZoom ? zoomable() : {})} />;
}
