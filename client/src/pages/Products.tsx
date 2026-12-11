import Seo from "@/components/Seo";
import CatalogView from "@/components/shop/CatalogView";

export default function Products() {
  return (
    <>
      <Seo
        title="Todos os produtos"
        description="A coleção completa SAINT VALLE: bonés, bermudas, slides, denim, camisetas, polos, suéteres e moletons selecionados peça por peça."
      />
      <CatalogView
        overline="Coleção completa"
        title="Todos os produtos"
        description="Peças escolhidas à mão — bonés, bermudas, slides, denim, camisetas, polos, suéteres e moletons que conversam entre si. Filtre por marca, categoria ou preço e monte o seu guarda-roupa."
      />
    </>
  );
}
