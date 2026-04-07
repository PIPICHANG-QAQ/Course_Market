import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Badge } from "@/components/ui/badge";
import { CheckCircle2, PlayCircle, Lock } from "lucide-react";

interface LessonListProps {
  chapters: { title: string; lessons: { title: string; duration: string; isFree: boolean }[] }[];
  progress?: number; // 0-100 placeholder
}

export function LessonList({ chapters, progress = 0 }: LessonListProps) {
  // Mock logic to show some lessons as completed based on progress
  const totalLessons = chapters.reduce((acc, c) => acc + c.lessons.length, 0);
  const completedCount = Math.floor((progress / 100) * totalLessons);
  
  let currentCount = 0;

  return (
    <Accordion type="multiple" defaultValue={chapters.map((_, i) => `item-${i}`)} className="w-full">
      {chapters.map((chapter, i) => (
        <AccordionItem key={i} value={`item-${i}`} className="border-border/50">
          <AccordionTrigger className="hover:no-underline hover:bg-muted/30 px-4 rounded-md transition-colors data-[state=open]:text-primary font-medium text-sm sm:text-base">
            {chapter.title}
          </AccordionTrigger>
          <AccordionContent className="pt-2 pb-4 px-1">
            <div className="space-y-1">
              {chapter.lessons.map((lesson, j) => {
                const isCompleted = currentCount < completedCount;
                currentCount++;
                
                return (
                  <div 
                    key={j} 
                    className="flex items-center justify-between p-3 rounded-md hover:bg-muted/50 transition-colors group cursor-pointer"
                  >
                    <div className="flex items-center gap-3 overflow-hidden">
                      {isCompleted ? (
                        <CheckCircle2 className="h-4 w-4 text-emerald-500 shrink-0" />
                      ) : lesson.isFree ? (
                        <PlayCircle className="h-4 w-4 text-primary shrink-0 group-hover:text-primary/80" />
                      ) : (
                        <Lock className="h-4 w-4 text-muted-foreground shrink-0" />
                      )}
                      
                      <span className={`text-sm truncate ${isCompleted ? 'text-muted-foreground' : 'text-foreground font-medium'}`}>
                        {lesson.title}
                      </span>
                      
                      {lesson.isFree && !isCompleted && (
                        <Badge variant="outline" className="bg-primary/5 text-primary border-primary/20 text-[10px] h-5 px-1.5 font-normal rounded-sm shrink-0">
                          免费试看
                        </Badge>
                      )}
                    </div>
                    
                    <span className="text-xs text-muted-foreground shrink-0 ml-4 font-mono">
                      {lesson.duration}
                    </span>
                  </div>
                );
              })}
            </div>
          </AccordionContent>
        </AccordionItem>
      ))}
    </Accordion>
  );
}
