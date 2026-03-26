import NextTopLoader from 'nextjs-toploader';
import { Inter } from "next/font/google";
import "@/styles/globals.css";
import { SolanaProvider } from "@/contexts/SolanaProvider";
import { ActorProvider } from "@/contexts/ActorContext";
import { NotificationProvider } from "@/contexts/NotificationContext";
import Header from "@/components/Header";
import ThemeRegistry from "@/components/ThemeRegistry";

const inter = Inter({ subsets: ["latin"] });


export const metadata = {
  title: "Supply Chain Tracker",
  description: "Una DApp para la trazabilidad de productos en la cadena de suministro.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es" suppressHydrationWarning>
      <body suppressHydrationWarning>
        <ThemeRegistry>
          <SolanaProvider>
            <ActorProvider>
              <NotificationProvider>
                <NextTopLoader
                  color="#2299DD"
                  initialPosition={0.08}
                  crawlSpeed={200}
                  height={3}
                  crawl={true}
                  easing="ease"
                  speed={200}
                  shadow="0 0 10px #2299DD,0 0 5px #2299DD"
                />
                <Header />
                <main>{children}</main>
              </NotificationProvider>
            </ActorProvider>
          </SolanaProvider>
        </ThemeRegistry>
      </body>
    </html>
  );
}
