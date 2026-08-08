import { StudyApp } from "../../components/StudyApp";

export default async function RoadSignSubcategoryPage({
  params,
}: {
  params: Promise<{ subcategory: string }>;
}) {
  const { subcategory } = await params;
  return <StudyApp initialView="category" category="road-signs" subcategory={subcategory} />;
}
