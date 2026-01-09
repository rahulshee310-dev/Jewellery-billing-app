
export interface Customer {
  name: string;
  address: string;
  mobile: string;
}

export interface InvoiceItem {
  id: string;
  description: string;
  weight: number;
  rate: number;
  makingCharges: number;
  amount: number;
}

export interface Totals {
  subtotal: number;
  cgst: number;
  sgst: number;
  grandTotal: number;
}

export interface InvoiceDetails {
  date: string;
  invoiceNo: string;
}
