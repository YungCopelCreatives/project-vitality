import { ARTICLES } from "@/lib/data/learn";
import Article from "./article";

export function generateStaticParams() {
  return ARTICLES.map((a) => ({ slug: a.slug }));
}

export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  return <Article slug={slug} />;
}
