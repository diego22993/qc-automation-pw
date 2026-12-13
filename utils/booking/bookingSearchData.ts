import { futureStay } from "./bookingDates";

export type BookingSearchData = {
  destination: string;
  adults: number;
  nights: number;
  checkIn: string;
  checkOut: string;
};

/** Búsqueda compartida por las actividades de Booking (Actividad 1 en adelante). */
export function defaultBookingSearch(): BookingSearchData {
  const nights = 5;
  const { checkIn, checkOut } = futureStay(45, nights);

  return {
    destination: "Mar del Plata",
    adults: 2,
    nights,
    checkIn,
    checkOut,
  };
}
