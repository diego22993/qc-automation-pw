import { Page, Locator, expect } from '@playwright/test';
import { BookingBasePage } from './BookingBasePage';

// Page Object del checkout: formulario "Ingresá tus datos" (book.html, stage=1)
export class BookingCheckoutPage extends BookingBasePage {
    private firstNameInput: Locator;
    private lastNameInput: Locator;
    private emailInput: Locator;
    private submitButton: Locator;

    constructor(page: Page) {
        super(page);
        this.firstNameInput = page.getByTestId('user-details-firstname');
        this.lastNameInput = page.getByTestId('user-details-lastname');
        this.emailInput = page.getByTestId('user-details-email');
        // Botón "Próximo paso: últimos datos"
        this.submitButton = page.locator('button[name="book"]');
    }

    // Intenta enviar el formulario con Nombre, Apellido y Email vacíos
    async submitEmptyForm() {
        // Hacemos click en cada campo (como un usuario) y los dejamos vacíos.
        // Además le da tiempo a Booking a terminar de cargar su JavaScript:
        // si se hace click en el botón demasiado rápido, no se validan los campos.
        await this.clickElement(this.firstNameInput);
        await this.clickElement(this.lastNameInput);
        await this.clickElement(this.emailInput);
        await this.clickElement(this.submitButton);
    }

    // Devuelve el input de un campo para poder hacer aserciones sobre él
    getField(campo: 'nombre' | 'apellido' | 'email'): Locator {
        if (campo === 'nombre') return this.firstNameInput;
        if (campo === 'apellido') return this.lastNameInput;
        return this.emailInput;
    }

    // Validación nativa HTML5: checkValidity() devuelve false si un campo "required" está vacío
    async isFieldValid(campo: 'nombre' | 'apellido' | 'email'): Promise<boolean> {
        return await this.getField(campo).evaluate((input: HTMLInputElement) => input.checkValidity());
    }

    // Mensaje personalizado de JavaScript que aparece debajo del campo.
    // El input indica cuál es su mensaje con el atributo aria-describedby (ej: ":rp:-note").
    async getErrorMessage(campo: 'nombre' | 'apellido' | 'email'): Promise<Locator> {
        // Booking agrega el atributo recién cuando muestra el error, por eso primero lo esperamos
        await expect(this.getField(campo)).toHaveAttribute('aria-describedby', /note/);
        const errorId = await this.getField(campo).getAttribute('aria-describedby');
        // El id tiene ":" por eso usamos el selector de atributo [id="..."] en vez de #id
        return this.page.locator(`[id="${errorId}"]`);
    }
}
