import ResolvedProjectRecipe from '@/components/docs/shared/game/ResolvedProjectRecipe';
import service from '@/lib/service';
import { ProjectContext } from '@repo/shared/types/service';
import env from '@repo/shared/env';
import InteractiveComponentPlaceholder from '@/components/docs/InteractiveComponentPlaceholder';

interface Props {
  id: string;
  ctx: ProjectContext;
}

export default async function ProjectRecipe(ctx: ProjectContext, props: Omit<Props, 'ctx'>) {
  if (env.isPreview()) {
    return <InteractiveComponentPlaceholder />;
  }

  const recipe = await service.content.getRecipe(props.id, ctx);
  if (!recipe) {
    return null;
  }

  return <ResolvedProjectRecipe recipe={recipe} ctx={ctx} />;
}
