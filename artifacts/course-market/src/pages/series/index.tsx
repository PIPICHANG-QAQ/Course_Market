import { useListSeries } from "@workspace/api-client-react";
import { SeriesCard } from "@/components/cards/SeriesCard";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";

export default function SeriesListPage() {
  const { data: seriesList } = useListSeries();
  const allSeries = seriesList ?? [];

  return (
    <div className="flex flex-col min-h-screen">
      <section className="bg-slate-900 text-white py-16 px-4">
        <div className="container mx-auto text-center">
          <h1 className="text-3xl sm:text-4xl font-bold mb-4 tracking-tight">热门专题学习</h1>
          <p className="text-slate-300 max-w-2xl mx-auto text-lg">系统化、结构化的学习路径，帮你快速掌握一门核心教学能力。</p>
        </div>
      </section>

      <div className="container mx-auto px-4 py-8">
        <Tabs defaultValue="all" className="mb-8 flex justify-center">
          <TabsList className="bg-muted/50 border border-border/50">
            <TabsTrigger value="all">全部专题</TabsTrigger>
            <TabsTrigger value="primary">小学</TabsTrigger>
            <TabsTrigger value="middle">初中</TabsTrigger>
            <TabsTrigger value="high">高中</TabsTrigger>
          </TabsList>
        </Tabs>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {allSeries.map(series => (
            <SeriesCard key={series.id} series={series} />
          ))}
        </div>
      </div>
    </div>
  );
}
