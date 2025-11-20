import { Inter } from "next/font/google";
import "@/styles/globals.css";
import "nprogress/nprogress.css"; // Importar estilos de nprogress aquí
import { Web3Provider } from "@/contexts/Web3Context";
import Header from "@/components/Header";
import ThemeRegistry from "@/components/ThemeRegistry";
import ProgressBar from "@/components/ProgressBar"; // Importar ProgressBar

const inter = Inter({ subsets: ["latin"] });


export const metadata = {
  title: "Supply Chain Tracker",
  description: "Una DApp para la trazabilidad de productos en la cadena de suministro.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es">
      <body>
        <ThemeRegistry>
          <Web3Provider>
            <ProgressBar />
            <Header />
            <main>{children}</main>
          </Web3Provider>
        </ThemeRegistry>
      </body>
    </html>
  );
}
