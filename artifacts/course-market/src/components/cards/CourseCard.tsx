import { Card, CardContent, CardFooter, CardHeader } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Star, Clock, BookOpen, Heart } from "lucide-react";
import { Link } from "react-router-dom";
import { Course } from "@/data/mockData";
import { useLearning } from "@/contexts/LearningContext";
import { cn } from "@/lib/utils";

interface CourseCardProps {
  course: Course;
  progress?: number;
  compact?: boolean;
}

export function CourseCard({ course, progress, compact = false }: CourseCardProps) {
  const { records, toggleFavorite } = useLearning();
  const isFavorited = records.find(r => r.courseId === course.id)?.isFavorited ?? false;

  const handleFavorite = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    toggleFavorite(course.id);
  };

  return (
    <Link to={`/courses/${course.id}`} className="block h-full group">
      <Card className="h-full overflow-hidden transition-all hover:shadow-md hover:-translate-y-1 flex flex-col cursor-pointer border-border/50">

        {/* Cover image area */}
        <div className={cn(
          "w-full relative flex flex-col justify-between",
          compact ? "h-32" : "h-40",
          course.coverGradient,
          "p-3"
        )}>
          {/* Top-left: 编辑推荐 badge */}
          {course.isFeatured && (
            <div>
              <Badge className="bg-white/20 hover:bg-white/30 text-white border-none backdrop-blur-sm shadow-none text-xs">
                编辑推荐
              </Badge>
            </div>
          )}

          {/* Spacer when no badge */}
          {!course.isFeatured && <div />}

          {/* Bottom row: tags on the left, heart on the right */}
          <div className="flex items-center justify-between gap-2">
            <div className="flex gap-1.5 flex-wrap">
              <Badge
                variant="secondary"
                className="bg-background/90 text-foreground border-none text-xs backdrop-blur-md px-2 py-0.5"
              >
                {course.subject}
              </Badge>
              <Badge
                variant="secondary"
                className="bg-background/90 text-foreground border-none text-xs backdrop-blur-md px-2 py-0.5"
              >
                {course.gradeLevel}
              </Badge>
            </div>

            <button
              onClick={handleFavorite}
              aria-label={isFavorited ? "取消收藏" : "收藏课程"}
              className={cn(
                "flex items-center justify-center h-8 w-8 rounded-full shrink-0 transition-all duration-200",
                isFavorited
                  ? "bg-rose-500/20 backdrop-blur-sm"
                  : "bg-black/20 backdrop-blur-sm hover:bg-black/30"
              )}
            >
              <Heart
                className={cn(
                  "h-4 w-4 transition-all duration-200",
                  isFavorited
                    ? "fill-rose-500 text-rose-500 scale-110"
                    : "text-white"
                )}
              />
            </button>
          </div>
        </div>

        {/* Course info */}
        <CardHeader className={cn("p-4 pb-2", compact ? "space-y-1" : "space-y-2")}>
          <h3 className={cn(
            "font-semibold text-foreground line-clamp-2 group-hover:text-primary transition-colors",
            compact ? "text-sm" : "text-base"
          )}>
            {course.title}
          </h3>
          <p className="text-sm text-muted-foreground flex items-center gap-1.5">
            <span className="font-medium text-foreground">{course.instructor}</span>
            <span className="text-xs opacity-80 truncate">{course.instructorTitle}</span>
          </p>
        </CardHeader>

        <CardContent className="p-4 pt-0 flex-1 flex flex-col justify-end">
          <div className="flex items-center justify-between text-xs text-muted-foreground mt-auto">
            <div className="flex items-center gap-1">
              <Star className="h-3 w-3 fill-amber-400 text-amber-400" />
              <span className="font-medium text-foreground">{course.rating}</span>
              <span className="opacity-70">({course.ratingCount})</span>
            </div>
            <div className="flex items-center gap-3">
              <div className="flex items-center gap-1"><Clock className="h-3 w-3" /><span>{course.duration}</span></div>
              <div className="flex items-center gap-1"><BookOpen className="h-3 w-3" /><span>{course.lessonCount}节</span></div>
            </div>
          </div>
        </CardContent>

        {progress !== undefined && (
          <CardFooter className="px-4 py-3 bg-muted/30 border-t border-border/50">
            <div className="w-full space-y-1.5">
              <div className="flex justify-between text-xs font-medium">
                <span className="text-muted-foreground">学习进度</span>
                <span className="text-primary">{progress}%</span>
              </div>
              <Progress value={progress} className="h-1.5" />
            </div>
          </CardFooter>
        )}
      </Card>
    </Link>
  );
}
