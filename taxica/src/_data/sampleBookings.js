// SAMPLE DATA, not real bookings or payments. Copied unchanged from the original
// my-booking.html and payment-history.html. Replace with data from the backend.
export default {
  bookings: [
    { id: "2376", car: "TOYOTA Camry", date: "24 march 2025", time: "03:15PM", price: "650 FCFA", status: "upcoming" },
    { id: "2330", car: "TOYOTA Carina E", date: "24 march 2025", time: "03:15PM", price: "650 FCFA", status: "canceled" },
    { id: "2340", car: "TOYOTA Yaris", date: "24 march 2025", time: "03:15PM", price: "650 FCFA", status: "completed" },
    { id: "2302", car: "TOYOTA Corola", date: "24 march 2025", time: "03:15PM", price: "650 FCFA", status: "completed" },
  ],
  payments: [
    { id: "2302", date: "20/04/2024", price: "500 FCFA", status: "paid" },
    { id: "2340", date: "21/04/2024", price: "1000 FCFA", status: "pending" },
    { id: "2378", date: "24/04/2024", price: "700 FCFA", status: "pending" },
    { id: "2380", date: "27/04/2024", price: "700 FCFA", status: "paid" },
    { id: "2348", date: "29/04/2024", price: "1000 FCFA", status: "paid" },
  ],
};
