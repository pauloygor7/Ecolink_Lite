import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { ArrowRight } from "lucide-react";

export interface ContextualAction {
  label: string;
  description: string;
  href: string;
  icon: React.ReactNode;
  variant?: "default" | "secondary" | "outline" | "ghost";
}

interface ContextualMenuProps {
  title: string;
  description?: string;
  actions: ContextualAction[];
}

/**
 * Componente de Menu Contextual
 * Mostra ações disponíveis relacionadas à página atual
 */
export function ContextualMenu({
  title,
  description,
  actions,
}: ContextualMenuProps) {
  return (
    <Card className="p-6 bg-gradient-to-br from-primary/5 to-secondary/5 border-primary/20">
      <div className="mb-4">
        <h3 className="text-lg font-semibold text-foreground">{title}</h3>
        {description && (
          <p className="text-sm text-muted-foreground mt-1">{description}</p>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        {actions.map((action, index) => (
          <Link key={index} href={action.href}>
            <Button
              variant={action.variant || "outline"}
              className="w-full justify-between group"
            >
              <div className="flex items-center gap-2">
                {action.icon}
                <div className="text-left">
                  <div className="font-medium">{action.label}</div>
                  <div className="text-xs opacity-75">{action.description}</div>
                </div>
              </div>
              <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </Button>
          </Link>
        ))}
      </div>
    </Card>
  );
}
