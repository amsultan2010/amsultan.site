import { useEffect } from "react";
import Cal, { getCalApi } from "@calcom/embed-react";

export default function CalEmbedInner() {
  useEffect(() => {
    let alive = true;
    getCalApi({ namespace: "coffeechat" }).then((cal) => {
      if (!alive) return;
      cal("ui", {
        theme: "dark",
        layout: "month_view",
        hideEventTypeDetails: false,
        styles: {
          body: { background: "#101013" },
        },
        cssVarsPerTheme: {
          light: { "cal-brand": "#0f0f0e" },
          dark: { "cal-brand": "#efece4" },
        },
      });
    });
    return () => {
      alive = false;
    };
  }, []);

  return (
    <Cal
      namespace="coffeechat"
      calLink="amsultan2010"
      style={{ width: "100%", height: "100%", overflow: "auto" }}
      config={{
        layout: "month_view",
        theme: "dark",
      }}
    />
  );
}
