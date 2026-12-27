export const toDate = (date: string) => new Date(`${date}T00:00:00`);

export const longDate = (date: string) =>
  toDate(date).toLocaleDateString('es-AR', { weekday: 'long', day: 'numeric', month: 'long' }).replace(',', '');
