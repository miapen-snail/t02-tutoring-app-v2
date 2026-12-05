// The app's fonts. Change a font here; theme.css maps these to Tailwind's
// font-sans (body), font-display (headings) and font-mono classes.
import { Geist_Mono, Noto_Sans, Nunito } from "next/font/google";

// FracKick prototype: Noto Sans for body text, Nunito for headings.
const body = Noto_Sans({ variable: "--font-body", subsets: ["latin"] });
const heading = Nunito({ variable: "--font-heading", subsets: ["latin"], weight: ["700", "800", "900"] });
const code = Geist_Mono({ variable: "--font-code", subsets: ["latin"] });

export const fontVariables = `${body.variable} ${heading.variable} ${code.variable}`;
