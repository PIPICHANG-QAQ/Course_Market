import { BookOpen } from "lucide-react";

export function Footer() {
  return (
    <footer className="border-t border-border/40 bg-card mt-auto">
      <div className="container mx-auto px-4 py-8 flex flex-col md:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-2 text-muted-foreground">
          <BookOpen className="h-5 w-5" />
          <span className="font-semibold">课程超市</span>
        </div>
        <p className="text-sm text-muted-foreground">
          专业教师的能力成长平台
        </p>
        <p className="text-xs text-muted-foreground">
          &copy; {new Date().getFullYear()} 课程超市. All rights reserved.
        </p>
      </div>
    </footer>
  );
}
