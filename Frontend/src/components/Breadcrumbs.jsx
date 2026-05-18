import { ChevronRight, Home } from "lucide-react";
import { Link } from "react-router-dom";

export function Breadcrumbs({ items }) {
  return (
    <nav className="breadcrumbs" aria-label="Breadcrumb">
      {items.map((item, index) => {
        const isLast = index === items.length - 1;
        const to = item.id ? `/app/folders/${item.id}` : "/app";

        return (
          <span className="breadcrumb-item" key={item.id || "home"}>
            {index > 0 && <ChevronRight size={16} />}
            {isLast ? (
              <span className="breadcrumb-current">
                {index === 0 && <Home size={16} />}
                {item.name}
              </span>
            ) : (
              <Link to={to}>
                {index === 0 && <Home size={16} />}
                {item.name}
              </Link>
            )}
          </span>
        );
      })}
    </nav>
  );
}
