import { isDrawable } from '../../../answers/check.ts';
import { ASKED } from '../../../answers/questions.ts';
import { company } from '../../../answers/facts.ts';
import { sceneFor } from '../../../answers/scenes.ts';
import { Answer } from '../../../stage/Answer.tsx';
import { FallStory } from '../../../stage/FallStory.tsx';
import { Refusal } from '../../../stage/Refusal.tsx';
import { Show } from '../../../stage/Stage.tsx';

export const dynamicParams = true;
export const generateStaticParams = () => Object.keys(ASKED).map((id) => ({ id }));

export default async function Question({ params }: { params: Promise<{ id: string }> }) {
  const scene = sceneFor((await params).id);
  if (!scene || !isDrawable(scene)) return <Refusal asked="" />;
  if (scene.diagram === 'domino') return <FallStory scene={scene} company={company} />;
  return (
    <>
      <Show scene={scene} />
      <Answer scene={scene} />
    </>
  );
}
