import { expect, test } from "../fixtures/saucedemo.fixture";
import { SauceInventoryPage } from "../../pages/saucedemo/SauceInventoryPage";
import { SauceProductDetailPage } from "../../pages/saucedemo/SauceProductDetailPage";



// Lee los nombres y precios del inventario y los combina en una lista de objetos.
async function getInventoryProducts(){};


test.describe(
  "SauceDemo - Inventario",
  { tag: ["@saucedemo", "@inventory"] },
  () => {
    test(
      "muestra productos en el inventario",
      async ({ page, authenticatedInventoryPage }) => {
       
      },
    );

    test(
      "ordena productos por nombre de A a Z",
      async ({ }) => {
        
      },
    );

    test(
      "ordena productos por precio de mayor a menor",
      async ({  }) => {
        
      }
    );

    test(
      "ordena productos por precio de menor a mayor",
      async ({ }) => {
        
      }
    );

    test(
      "abre el detalle de un producto del inventario",
      async ({ }) => {
              },
    );
  },
);

