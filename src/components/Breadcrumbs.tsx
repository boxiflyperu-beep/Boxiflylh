import { Link } from "react-router-dom";
import { ChevronRight, Home } from "lucide-react";

interface BreadcrumbItem {
  label: string;
  href?: string;
}

interface BreadcrumbsProps {
  items: BreadcrumbItem[];
}

export function Breadcrumbs({ items }: BreadcrumbsProps) {
  return (
    <nav aria-label="breadcrumb" className="animate-fade-in">
      <ol className="flex items-center gap-2 text-sm text-muted-foreground flex-wrap">
        <li className="flex items-center gap-2">
          <Link
            to="/"
            className="flex items-center gap-1 hover:text-primary transition-colors"
          >
            <Home className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Inicio</span>
          </Link>
          <ChevronRight className="h-3.5 w-3.5" />
        </li>

        {items.map((item, index) => {
          const isLast = index === items.length - 1;

          return (
            <li key={index} className="flex items-center gap-2">
              {item.href && !isLast ? (
                <>
                  <Link
                    to={item.href}
                    className="hover:text-primary transition-colors line-clamp-1"
                  >
                    {item.label}
                  </Link>
                  <ChevronRight className="h-3.5 w-3.5 flex-shrink-0" />
                </>
              ) : (
                <span className="text-foreground font-medium line-clamp-1">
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
