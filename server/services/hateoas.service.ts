/**
 * HATEOAS Service - Hypermedia As The Engine Of Application State
 * Fornece links de navegação em cada resposta da API
 */

export interface HateoasLink {
  rel: string; // Relação do link (self, next, prev, related, etc)
  href: string; // URL do link
  method?: string; // Método HTTP (GET, POST, etc)
  title?: string; // Descrição do link
}

export interface HateoasResponse<T> {
  data: T;
  links: HateoasLink[];
}

/**
 * Gera links para o dashboard de uma empresa
 */
export function getDashboardLinks(companyId: number): HateoasLink[] {
  return [
    {
      rel: "self",
      href: `/dashboard`,
      method: "GET",
      title: "Dashboard da empresa",
    },
    {
      rel: "data-entry",
      href: `/data-entry`,
      method: "GET",
      title: "Inserir dados de consumo",
    },
    {
      rel: "insights",
      href: `/insights`,
      method: "GET",
      title: "Ver insights e recomendações",
    },
    {
      rel: "reports",
      href: `/reports`,
      method: "GET",
      title: "Gerar e baixar relatórios",
    },
    {
      rel: "company-settings",
      href: `/settings/company`,
      method: "GET",
      title: "Configurações da empresa",
    },
  ];
}

/**
 * Gera links para a página de entrada de dados
 */
export function getDataEntryLinks(): HateoasLink[] {
  return [
    {
      rel: "self",
      href: `/data-entry`,
      method: "GET",
      title: "Entrada de dados",
    },
    {
      rel: "back",
      href: `/dashboard`,
      method: "GET",
      title: "Voltar ao dashboard",
    },
    {
      rel: "insights",
      href: `/insights`,
      method: "GET",
      title: "Ver insights baseado nos dados",
    },
    {
      rel: "manual-entry",
      href: `/data-entry?tab=manual`,
      method: "GET",
      title: "Entrada manual de dados",
    },
    {
      rel: "upload",
      href: `/data-entry?tab=upload`,
      method: "GET",
      title: "Upload de planilha",
    },
    {
      rel: "ocr",
      href: `/data-entry?tab=ocr`,
      method: "GET",
      title: "OCR de fatura",
    },
  ];
}

/**
 * Gera links para a página de insights
 */
export function getInsightsLinks(): HateoasLink[] {
  return [
    {
      rel: "self",
      href: `/insights`,
      method: "GET",
      title: "Insights e recomendações",
    },
    {
      rel: "back",
      href: `/dashboard`,
      method: "GET",
      title: "Voltar ao dashboard",
    },
    {
      rel: "data-entry",
      href: `/data-entry`,
      method: "GET",
      title: "Inserir mais dados",
    },
    {
      rel: "reports",
      href: `/reports`,
      method: "GET",
      title: "Gerar relatório com insights",
    },
  ];
}

/**
 * Gera links para a página de relatórios
 */
export function getReportsLinks(): HateoasLink[] {
  return [
    {
      rel: "self",
      href: `/reports`,
      method: "GET",
      title: "Relatórios ESG",
    },
    {
      rel: "back",
      href: `/dashboard`,
      method: "GET",
      title: "Voltar ao dashboard",
    },
    {
      rel: "insights",
      href: `/insights`,
      method: "GET",
      title: "Ver insights",
    },
    {
      rel: "data-entry",
      href: `/data-entry`,
      method: "GET",
      title: "Inserir mais dados",
    },
  ];
}

/**
 * Gera links para a landing page
 */
export function getLandingLinks(isAuthenticated: boolean): HateoasLink[] {
  const links: HateoasLink[] = [
    {
      rel: "self",
      href: `/`,
      method: "GET",
      title: "Landing page",
    },
  ];

  if (isAuthenticated) {
    links.push({
      rel: "dashboard",
      href: `/dashboard`,
      method: "GET",
      title: "Ir para dashboard",
    });
  } else {
    links.push({
      rel: "signup",
      href: `/signup`,
      method: "GET",
      title: "Criar conta",
    });
  }

  return links;
}

/**
 * Gera links para a página de signup
 */
export function getSignupLinks(): HateoasLink[] {
  return [
    {
      rel: "self",
      href: `/signup`,
      method: "GET",
      title: "Criar conta",
    },
    {
      rel: "back",
      href: `/`,
      method: "GET",
      title: "Voltar para landing page",
    },
    {
      rel: "dashboard",
      href: `/dashboard`,
      method: "GET",
      title: "Ir para dashboard após criar conta",
    },
  ];
}

/**
 * Envolve uma resposta com links HATEOAS
 */
export function withHateoas<T>(data: T, links: HateoasLink[]): HateoasResponse<T> {
  return {
    data,
    links,
  };
}
