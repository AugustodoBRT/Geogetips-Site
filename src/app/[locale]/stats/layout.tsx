import { metadadosDaRota, type ParamsDeIdioma } from "@/lib/metadados";
import { textoDasRotas } from "@/texto/rotas";

export function generateMetadata({ params }: ParamsDeIdioma) {
  return metadadosDaRota("estatisticas", textoDasRotas().estatisticas, params);
}

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
