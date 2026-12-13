import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { MotionConfig } from "motion/react";
import "@fontsource-variable/bricolage-grotesque/opsz.css";
import "@fontsource-variable/figtree";
import "./index.css";
import App from "./App.tsx";
import { ThemeProvider } from "./ui/theme";

createRoot(document.getElementById("root")!).render(
    <StrictMode>
        <ThemeProvider>
            <MotionConfig reducedMotion="user">
                <App />
            </MotionConfig>
        </ThemeProvider>
    </StrictMode>,
);
