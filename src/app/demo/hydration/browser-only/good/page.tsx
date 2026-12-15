import { ThemeDemoShell } from "../_components/theme-demo-shell";
import { ThemeCardGood } from "../_components/theme-cards";
import { ThemeScript } from "../_components/theme-script";

export default function Page() {
  return <ThemeDemoShell card={<ThemeCardGood />} after={<ThemeScript />} />;
}
