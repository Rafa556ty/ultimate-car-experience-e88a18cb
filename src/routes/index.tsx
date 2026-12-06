import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import "../game-loading.css";

export const Route = createFileRoute("/")({
  ssr: false,
  head: () => ({
    meta: [
      { title: "Supercar Highway Dash" },
      { name: "description", content: "Jogo de corrida de supercarros na rodovia, com fuga da polícia e garagem." },
      { property: "og:title", content: "Supercar Highway Dash" },
      { property: "og:description", content: "Corra entre o trânsito, escape da polícia e monte sua garagem de supercarros." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

const tips = [
  "Freie antes de mudar de faixa. Em alta velocidade, faça movimentos curtos.",
  "No teclado, pressione C para mudar a câmera e H para buzinar.",
  "Na chuva, mantenha mais distância do trânsito.",
  "Cuidado: 5 batidas fortes e o carro quebra de vez.",
];

type TrackStage = { progress: number; label: string; car?: string };
const covers: Record<string, string> = {
  revuelto: "/game/media/revuelto-store.jpg",
  "mustang-rtr": "/game/media/mustang-rtr-store.jpg",
  chiron: "/game/media/chiron-road.jpg",
  svj: "/game/media/svj.jpg",
};
let client: Promise<unknown> | undefined;

function Index() {
  const [stage, setStage] = useState<TrackStage | null>(null);
  const [tip, setTip] = useState(0);
  const [failed, setFailed] = useState(false);
  const [notice, setNotice] = useState(false);
  const loading = stage !== null;

  useEffect(() => {
    const listen = (event: Event) => setStage((event as CustomEvent<TrackStage | null>).detail);
    const trackError = () => setNotice(true);
    window.addEventListener("highway:track-stage", listen);
    window.addEventListener("highway:track-error", trackError);
    client ??= new Promise<void>((resolve, reject) => {
      const script = document.createElement("script");
      script.type = "module";
      script.src = "/game/index-v3.js";
      script.onload = () => resolve();
      script.onerror = reject;
      document.head.appendChild(script);
    });
    client.catch(() => setFailed(true));
    return () => {
      window.removeEventListener("highway:track-stage", listen);
      window.removeEventListener("highway:track-error", trackError);
    };
  }, []);

  useEffect(() => {
    if (!loading) return;
    const interval = window.setInterval(() => setTip((value) => (value + 1) % tips.length), 2900);
    return () => window.clearInterval(interval);
  }, [loading]);

  return (
    <>
      <div id="highway-client" data-test-drive="" inert={loading} />
      {failed && (
        <div className="track-failed" role="alert">
          Não foi possível abrir o jogo. <button onClick={() => location.reload()}>Tentar novamente</button>
        </div>
      )}
      {notice && !stage && (
        <div className="track-notice" role="alert">
          Não foi possível carregar a pista. <button onClick={() => setNotice(false)}>Fechar</button>
        </div>
      )}
      {stage && (
        <section className="track-loading" aria-label="Carregando a pista" aria-busy={stage.progress < 100}>
          <div
            className="track-loading-photo"
            style={{ backgroundImage: `url(${covers[stage.car ?? ""] ?? "/menu/rodovia.webp"})` }}
          />
          <div className="track-loading-brand">
            SUPERCAR <span>HIGHWAY DASH</span>
          </div>
          <div className="track-loading-bottom">
            <div className="track-loading-caption">
              <div>
                <p>PREPARAÇÃO DE CORRIDA</p>
                <h1>CARREGANDO A PISTA</h1>
              </div>
              <strong>
                {stage.progress}
                <span>%</span>
              </strong>
            </div>
            <div
              className="track-loading-bar"
              role="progressbar"
              aria-label="Progresso do carregamento"
              aria-valuenow={stage.progress}
              aria-valuemin={0}
              aria-valuemax={100}
            >
              <div style={{ width: `${stage.progress}%` }} />
            </div>
            <div className="track-loading-foot">
              <div role="status">{stage.label}</div>
              <aside>
                <span>DICA DE PILOTAGEM</span>
                <div>{tips[tip]}</div>
              </aside>
            </div>
          </div>
        </section>
      )}
    </>
  );
}
