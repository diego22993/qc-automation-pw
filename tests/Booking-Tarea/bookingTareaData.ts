// Datos compartidos por las actividades. El destino puede cambiarse sin tocar
// los tests:  BOOKING_DESTINO="Madrid" npx playwright test --grep @booking
import { futureStay } from "../../utils/booking/bookingDates";

export const DESTINO = process.env.BOOKING_DESTINO ?? "Madrid";
export const ADULTOS = 2;
export const { checkIn, checkOut } = futureStay(45, 5);
