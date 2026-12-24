import { Answer, questionParams } from '../../answer';

export const dynamicParams = false;
export const generateStaticParams = questionParams;

export default async function Page({ params }: { params: Promise<{ question: string }> }) {
  return <Answer {...await params} />;
}
