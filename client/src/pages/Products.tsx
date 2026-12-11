import Seo from "@/components/Seo";
import CatalogView from "@/components/shop/CatalogView";

export default function Products() {
  return (
    <>
      <Seo
        title="Todos os produtos"
        description="A coleção completa SAINT VALLE: bonés, bermudas, shorts, slides, camisetas e polos das principais casas de moda, selecionados peça por peça."
      />
      <CatalogView
        overline="Coleção completa"
        title="Todos os produtos"
        description="Vinte e sete peças escolhidas à mão — bonés, bermudas, shorts, slides, camisetas e polos que conversam entre si. Filtre por marca, categoria ou preço e monte o seu guarda-roupa de verão."
      />
    </>
  );
}
