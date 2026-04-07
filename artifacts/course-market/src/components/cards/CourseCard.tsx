import { Card, CardContent, CardFooter, CardHeader } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Star, Clock, BookOpen, Heart } from "lucide-react";
import { Link } from "wouter";
import { Course } from "@/data/mockData";
import { Button } from "@/components/ui/button";

interface CourseCardProps {
  course: Course;
  progress?: number;
  isFavorited?: boolean;
  compact?: boolean;
}

export function CourseCard({ course, progress, isFavorited, compact = false }: CourseCardProps) {
  return (
    <Link href={`/courses/${course.id}`} className="block h-full group">
      <Card className="h-full overflow-hidden transition-all hover:shadow-md hover:-translate-y-1 flex flex-col cursor-pointer border-border/50">
        <div className={`w-full relative ${compact ? 'h-32' : 'h-40'} ${course.coverGradient} p-4 flex flex-col justify-end`}>
          {course.isFeatured && (
            <Badge className="absolute top-3 left-3 bg-white/20 hover:bg-white/30 text-white border-none backdrop-blur-sm shadow-none">编辑推荐</Badge>
          )}
          <Button 
            variant="ghost" 
            size="icon" 
            className="absolute top-2 right-2 text-white hover:bg-white/20 h-8 w-8 rounded-full"
            onClick={(e) => {
              e.preventDefault();
              // toggle fav logic
            }}
          >
            <Heart className={`h-4 w-4 ${isFavorited ? 'fill-rose-500 text-rose-500' : ''}`} />
          </Button>
          <div className="flex gap-2">
            <Badge variant="secondary" className="bg-background/90 text-foreground border-none text-xs backdrop-blur-md">{course.subject}</Badge>
            <Badge variant="secondary" className="bg-background/90 text-foreground border-none text-xs backdrop-blur-md">{course.gradeLevel}</Badge>
          </div>
        </div>
        
        <CardHeader className={`p-4 pb-2 ${compact ? 'space-y-1' : 'space-y-2'}`}>
          <h3 className={`font-semibold text-foreground line-clamp-2 group-hover:text-primary transition-colors ${compact ? 'text-sm' : 'text-base'}`}>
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
