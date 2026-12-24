import { Answer, pickParams } from '../../../answer';

export const dynamicParams = false;
export const generateStaticParams = pickParams;

export default async function Page({
  params,
}: {
  params: Promise<{ question: string; pick: string }>;
}) {
  return <Answer {...await params} />;
}
