import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Layers, Clock, BookCopy } from "lucide-react";
import { Link } from "react-router-dom";
import type { SeriesResponse } from "@workspace/api-client-react";

interface SeriesCardProps {
  series: SeriesResponse;
}

export function SeriesCard({ series }: SeriesCardProps) {
  return (
    <Link to={`/series/${series.id}`} className="block h-full group">
      <Card className="h-full overflow-hidden transition-all hover:shadow-md hover:-translate-y-1 flex flex-col cursor-pointer border-border/50">
        <div className={`w-full relative h-32 ${series.coverGradient} p-5 flex items-center justify-center text-white`}>
          <Layers className="h-10 w-10 opacity-20 absolute right-4 bottom-4" />
          <h3 className="font-bold text-lg text-center relative z-10 px-4 drop-shadow-sm">{series.title}</h3>
          <Badge className="absolute top-3 left-3 bg-white/20 text-white border-none backdrop-blur-sm">{series.targetGrade}</Badge>
        </div>

        <CardHeader className="p-5 pb-3">
          <p className="text-sm text-muted-foreground line-clamp-2">
            {series.description}
          </p>
        </CardHeader>

        <CardContent className="p-5 pt-0 mt-auto">
          <div className="flex flex-wrap gap-2 mb-4">
            {series.tags.slice(0, 3).map((tag: string) => (
              <Badge key={tag} variant="outline" className="text-xs bg-muted/50 font-normal">{tag}</Badge>
            ))}
          </div>
          <div className="flex items-center justify-between text-sm text-muted-foreground pt-4 border-t border-border/50">
            <div className="flex items-center gap-1.5">
              <BookCopy className="h-4 w-4 text-primary/70" />
              <span className="font-medium">{series.courseCount} 门课程</span>
            </div>
            <div className="flex items-center gap-1.5">
              <Clock className="h-4 w-4 text-primary/70" />
              <span>总时长 {series.totalDuration}</span>
            </div>
          </div>
        </CardContent>
      </Card>
    </Link>
  );
}
