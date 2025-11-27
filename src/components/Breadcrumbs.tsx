import { Link } from "react-router-dom";
import { ChevronRight, Home } from "lucide-react";
import { Progress } from "@/components/ui/progress";

interface BreadcrumbItem {
  label: string;
  href?: string;
}

interface BreadcrumbsProps {
  items: BreadcrumbItem[];
}

export function Breadcrumbs({ items }: BreadcrumbsProps) {
  // Calculate navigation depth (home + items)
  const totalDepth = items.length + 1;
  const maxDepth = 5; // Maximum expected depth for scaling
  const progressPercentage = Math.min((totalDepth / maxDepth) * 100, 100);

  return (
    <nav 
      aria-label="breadcrumb" 
      className="animate-fade-in space-y-3"
    >
      {/* Progress Bar Indicator */}
      <div className="flex items-center gap-3">
        <div className="flex-1 relative group">
          <Progress 
            value={progressPercentage} 
            className="h-1.5 animate-scale-in transition-all duration-300 group-hover:h-2"
          />
          {/* Animated progress dot */}
          <div 
            className="absolute top-1/2 -translate-y-1/2 h-2.5 w-2.5 rounded-full bg-primary shadow-lg transition-all duration-500 ease-out animate-pulse"
            style={{ 
              left: `calc(${progressPercentage}% - 5px)`,
              animationDuration: "2s",
              boxShadow: `0 0 10px hsl(var(--primary))`,
            }}
          >
            {/* Inner glow */}
            <div className="absolute inset-0 rounded-full bg-primary opacity-50 animate-ping" style={{ animationDuration: "2s" }} />
          </div>
          {/* Depth indicator labels */}
          <div className="absolute -bottom-5 left-0 right-0 flex justify-between text-[10px] text-muted-foreground/50 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
            <span>Inicio</span>
            <span className="hidden sm:inline">Navegación profunda</span>
          </div>
        </div>
        <div className="flex items-center gap-1.5 text-xs font-medium text-muted-foreground bg-muted px-2.5 py-1.5 rounded-lg animate-scale-in shadow-sm hover:shadow-md transition-all duration-300 hover:scale-105">
          <div className="flex items-baseline gap-1">
            <span className="text-primary font-bold text-sm tabular-nums">{totalDepth}</span>
            <span className="text-muted-foreground/50">/</span>
            <span className="tabular-nums">{maxDepth}</span>
          </div>
          <span className="hidden sm:inline ml-0.5 text-muted-foreground/70">niveles</span>
        </div>
      </div>

      {/* Breadcrumb Trail */}
      <ol className="flex items-center gap-2 text-sm text-muted-foreground flex-wrap">
        {/* Home Link - Always visible with animation */}
        <li 
          className="flex items-center gap-2 animate-slide-in-right"
          style={{ animationDelay: "0ms" }}
        >
          <Link
            to="/"
            className="group flex items-center gap-1 transition-all duration-300 hover:text-primary hover:scale-105 relative"
          >
            <Home className="h-3.5 w-3.5 transition-transform duration-300 group-hover:scale-110" />
            <span className="hidden sm:inline relative after:content-[''] after:absolute after:w-full after:scale-x-0 after:h-0.5 after:bottom-0 after:left-0 after:bg-primary after:origin-bottom-right after:transition-transform after:duration-300 group-hover:after:scale-x-100 group-hover:after:origin-bottom-left">
              Inicio
            </span>
          </Link>
          <ChevronRight className="h-3.5 w-3.5 text-muted-foreground/50 transition-colors duration-300" />
        </li>

        {/* Breadcrumb Items with staggered animation */}
        {items.map((item, index) => {
          const isLast = index === items.length - 1;
          const animationDelay = (index + 1) * 100; // 100ms delay per item

          return (
            <li 
              key={index} 
              className="flex items-center gap-2 animate-slide-in-right"
              style={{ animationDelay: `${animationDelay}ms` }}
            >
              {item.href && !isLast ? (
                <>
                  <Link
                    to={item.href}
                    className="group relative line-clamp-1 transition-all duration-300 hover:text-primary hover:scale-105 after:content-[''] after:absolute after:w-full after:scale-x-0 after:h-0.5 after:bottom-0 after:left-0 after:bg-primary after:origin-bottom-right after:transition-transform after:duration-300 hover:after:scale-x-100 hover:after:origin-bottom-left"
                  >
                    {item.label}
                  </Link>
                  <ChevronRight className="h-3.5 w-3.5 flex-shrink-0 text-muted-foreground/50 transition-colors duration-300" />
                </>
              ) : (
                <span className="text-foreground font-medium line-clamp-1 px-2 py-1 rounded-md bg-primary/10 animate-scale-in">
                  {item.label}
                </span>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
