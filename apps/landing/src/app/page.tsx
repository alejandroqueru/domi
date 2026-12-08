import { Landing } from "@/components/landing";
import { LanguageProvider } from "@/lib/language";

export default function HomePage() {
  return (
    <LanguageProvider>
      <Landing />
    </LanguageProvider>
  );
}
