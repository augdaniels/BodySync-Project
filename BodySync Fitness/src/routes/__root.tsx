import { Outlet, createRootRoute, HeadContent, Scripts } from "@tanstack/react-router";

import appCss from "../styles.css?url";
import { AppProvider } from "@/state/AppState";
import { ToastHost } from "@/components/Feedback";

function NotFoundComponent() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="max-w-md text-center">
        <h1 className="text-7xl font-bold text-foreground">404</h1>
        <h2 className="mt-4 text-xl font-semibold text-foreground">Página não encontrada</h2>
        <p className="mt-2 text-sm text-[color:var(--color-muted-foreground)]">
          A página que você procura não existe.
        </p>
        <a
          href="/"
          className="mt-6 inline-flex items-center justify-center rounded-md bg-accent px-4 py-2 text-sm font-semibold text-white"
        >
          Voltar ao início
        </a>
      </div>
    </div>
  );
}

export const Route = createRootRoute({
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1" },
      { title: "BodySync — Treine melhor, coma certo" },
      {
        name: "description",
        content:
          "BodySync: planos de treino e refeições personalizadas com IA para cutting e bulking.",
      },
      { property: "og:title", content: "BodySync — Treine melhor, coma certo" },
      {
        property: "og:description",
        content:
          "Planos de treino e refeições personalizadas com IA para cutting e bulking.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { name: "twitter:title", content: "BodySync — Treine melhor, coma certo" },
      { name: "description", content: "BodySync is a fitness and nutrition web application designed to help users track workouts and generate personalized meal plans." },
      { property: "og:description", content: "BodySync is a fitness and nutrition web application designed to help users track workouts and generate personalized meal plans." },
      { name: "twitter:description", content: "BodySync is a fitness and nutrition web application designed to help users track workouts and generate personalized meal plans." },
      { property: "og:image", content: "https://storage.googleapis.com/gpt-engineer-file-uploads/attachments/og-images/89ea36a7-323f-4216-afb6-619552c135dd" },
      { name: "twitter:image", content: "https://storage.googleapis.com/gpt-engineer-file-uploads/attachments/og-images/89ea36a7-323f-4216-afb6-619552c135dd" },
    ],
    links: [
      { rel: "preconnect", href: "https://fonts.googleapis.com" },
      { rel: "preconnect", href: "https://fonts.gstatic.com", crossOrigin: "anonymous" },
      { rel: "stylesheet", href: "https://fonts.googleapis.com/css2?family=Outfit:wght@400;500;600;700;800&display=swap" },
      { rel: "stylesheet", href: appCss },
    ],
  }),
  shellComponent: RootShell,
  component: RootComponent,
  notFoundComponent: NotFoundComponent,
});

function RootShell({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-BR">
      <head>
        <HeadContent />
      </head>
      <body>
        {children}
        <Scripts />
      </body>
    </html>
  );
}

function RootComponent() {
  return (
    <AppProvider>
      <Outlet />
      <ToastHost />
    </AppProvider>
  );
}
