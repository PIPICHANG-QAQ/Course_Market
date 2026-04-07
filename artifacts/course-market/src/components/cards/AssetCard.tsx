import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { FileText, FileSpreadsheet, MessageSquare, BookOpen, FileDigit, CheckSquare, Download, Eye } from "lucide-react";

interface AssetCardProps {
  asset: {
    id: string;
    type: string;
    title: string;
    fileFormat: string;
    fileSize: string;
    description: string;
    previewAvailable: boolean;
  };
}

const typeConfig: Record<string, { icon: React.ElementType, color: string, bg: string, label: string }> = {
  lesson_plan: { icon: FileText, color: "text-blue-600", bg: "bg-blue-100", label: "教案模板" },
  ppt: { icon: FileSpreadsheet, color: "text-orange-600", bg: "bg-orange-100", label: "课件" },
  prompt: { icon: MessageSquare, color: "text-purple-600", bg: "bg-purple-100", label: "提示词" },
  guide: { icon: BookOpen, color: "text-green-600", bg: "bg-green-100", label: "应用说明" },
  worksheet: { icon: FileDigit, color: "text-yellow-600", bg: "bg-yellow-100", label: "练习设计" },
  rubric: { icon: CheckSquare, color: "text-red-600", bg: "bg-red-100", label: "评价量表" }
};

export function AssetCard({ asset }: AssetCardProps) {
  const config = typeConfig[asset.type] || { icon: FileText, color: "text-slate-600", bg: "bg-slate-100", label: "未知" };
  const Icon = config.icon;

  return (
    <Card className="overflow-hidden transition-all hover:shadow-md hover:border-primary/30 group">
      <CardContent className="p-4 sm:p-5 flex flex-col sm:flex-row gap-4 sm:items-center">
        <div className={`shrink-0 w-12 h-12 rounded-xl flex items-center justify-center ${config.bg}`}>
          <Icon className={`h-6 w-6 ${config.color}`} />
        </div>
        
        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between gap-2 mb-1">
            <h4 className="font-medium text-foreground truncate" title={asset.title}>
              {asset.title}
            </h4>
            <div className="flex items-center gap-2 shrink-0">
              <Badge variant="outline" className="text-[10px] h-5 px-1.5 font-normal rounded-sm">
                {asset.fileFormat}
              </Badge>
              <span className="text-[10px] text-muted-foreground">{asset.fileSize}</span>
            </div>
          </div>
          <p className="text-xs text-muted-foreground line-clamp-1 mb-2">
            {asset.description}
          </p>
          <div className="flex items-center gap-2 mt-3 sm:mt-0">
            <Badge variant="secondary" className="text-[10px] font-normal rounded-sm bg-muted text-muted-foreground">
              {config.label}
            </Badge>
          </div>
        </div>

        <div className="flex sm:flex-col gap-2 shrink-0 sm:ml-2">
          {asset.previewAvailable && (
            <Button variant="outline" size="sm" className="h-8 flex-1 sm:flex-none">
              <Eye className="w-3.5 h-3.5 mr-1" />
              预览
            </Button>
          )}
          <Button variant="default" size="sm" className="h-8 flex-1 sm:flex-none bg-primary hover:bg-primary/90">
            <Download className="w-3.5 h-3.5 mr-1" />
            下载
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
