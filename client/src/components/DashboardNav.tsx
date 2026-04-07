import { Link } from "wouter";
import { BarChart3, FileText, Lightbulb, Upload, LogOut, Menu, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useState } from "react";
import { trpc } from "@/lib/trpc";
import { useAuth } from "@/_core/hooks/useAuth";

export default function DashboardNav() {
  const [isOpen, setIsOpen] = useState(false);
  const { user } = useAuth();
  const logout = trpc.auth.logout.useMutation({
    onSuccess: () => {
      window.location.href = "/";
    },
  });

  const navItems = [
    { label: "Dashboard", href: "/dashboard", icon: BarChart3 },
    { label: "Entrada de Dados", href: "/data-entry", icon: Upload },
    { label: "Insights", href: "/insights", icon: Lightbulb },
    { label: "Relatórios", href: "/reports", icon: FileText },
  ];

  return (
    <>
      {/* Mobile Menu Button */}
      <div className="lg:hidden fixed top-4 right-4 z-50">
        <Button
          variant="ghost"
          size="icon"
          onClick={() => setIsOpen(!isOpen)}
          className="bg-white shadow-lg"
        >
          {isOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </Button>
      </div>

      {/* Sidebar */}
      <aside
        className={`fixed left-0 top-0 h-screen w-64 bg-gradient-to-b from-primary to-primary/90 text-white p-6 transition-transform duration-300 z-40 ${
          isOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"
        }`}
      >
        {/* Logo */}
        <div className="mb-8">
          <h1 className="text-2xl font-bold">Ecolink</h1>
          <p className="text-sm text-primary-foreground/80">ESG Management</p>
        </div>

        {/* User Info */}
        {user && (
          <div className="mb-8 p-4 bg-white/10 rounded-lg">
            <p className="text-sm font-medium">{user.name || user.email}</p>
            <p className="text-xs text-primary-foreground/70">Usuário Premium</p>
          </div>
        )}

        {/* Navigation */}
        <nav className="space-y-2 mb-8">
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                className="flex items-center gap-3 px-4 py-3 rounded-lg hover:bg-white/10 transition text-primary-foreground/90 hover:text-white cursor-pointer block"
                onClick={() => setIsOpen(false)}
              >
                <Icon className="w-5 h-5" />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>

        {/* Logout */}
        <div className="border-t border-white/10 pt-4">
          <Button
            variant="ghost"
            className="w-full justify-start text-primary-foreground/90 hover:text-white hover:bg-white/10"
            onClick={() => logout.mutate()}
          >
            <LogOut className="w-5 h-5 mr-3" />
            Sair
          </Button>
        </div>
      </aside>

      {/* Overlay */}
      {isOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-30 lg:hidden"
          onClick={() => setIsOpen(false)}
        />
      )}
    </>
  );
}
