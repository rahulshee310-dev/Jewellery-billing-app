
import React, { useState, useEffect, useCallback, useMemo, useRef } from 'react';
import { Customer, InvoiceItem, Totals, InvoiceDetails } from './types';
import { PRODUCTS, TAX_RATE } from './constants';
import { Plus, Trash2, Printer, RefreshCw, Smartphone, MapPin, User, FileText, Download, Loader2 } from 'lucide-react';

declare var html2pdf: any;

const App: React.FC = () => {
  const [isGenerating, setIsGenerating] = useState(false);
  const invoiceRef = useRef<HTMLDivElement>(null);

  // Initial state for invoice details
  const [invoiceDetails, setInvoiceDetails] = useState<InvoiceDetails>({
    date: new Date().toISOString().split('T')[0],
    invoiceNo: Math.floor(1000 + Math.random() * 9000).toString(),
  });

  const [customer, setCustomer] = useState<Customer>({
    name: '',
    address: '',
    mobile: '',
  });

  const [items, setItems] = useState<InvoiceItem[]>([
    { id: '1', description: '', weight: 0, rate: 0, makingCharges: 0, amount: 0 }
  ]);

  // Calculate totals whenever items change
  const totals: Totals = useMemo(() => {
    const subtotal = items.reduce((sum, item) => sum + item.amount, 0);
    const cgst = subtotal * TAX_RATE;
    const sgst = subtotal * TAX_RATE;
    return {
      subtotal,
      cgst,
      sgst,
      grandTotal: subtotal + cgst + sgst,
    };
  }, [items]);

  const addItem = () => {
    const newItem: InvoiceItem = {
      id: Math.random().toString(36).substr(2, 9),
      description: '',
      weight: 0,
      rate: 0,
      makingCharges: 0,
      amount: 0,
    };
    setItems([...items, newItem]);
  };

  const removeItem = (id: string) => {
    if (items.length > 1) {
      setItems(items.filter((item) => item.id !== id));
    } else {
      setItems([{ id: '1', description: '', weight: 0, rate: 0, makingCharges: 0, amount: 0 }]);
    }
  };

  const updateItem = (id: string, field: keyof InvoiceItem, value: any) => {
    setItems((prevItems) =>
      prevItems.map((item) => {
        if (item.id === id) {
          const updatedItem = { ...item, [field]: value };
          const weight = field === 'weight' ? Number(value) : item.weight;
          const rate = field === 'rate' ? Number(value) : item.rate;
          const making = field === 'makingCharges' ? Number(value) : item.makingCharges;
          updatedItem.amount = (weight * (rate / 10)) + making;
          return updatedItem;
        }
        return item;
      })
    );
  };

  const handlePrint = () => {
    window.focus();
    window.print();
  };

  const handleDownloadPDF = async () => {
    if (!invoiceRef.current) return;
    
    setIsGenerating(true);
    const element = invoiceRef.current;
    
    // Configure PDF options
    const opt = {
      margin: 10,
      filename: `Manaskamana_Invoice_${invoiceDetails.invoiceNo}.pdf`,
      image: { type: 'jpeg', quality: 0.98 },
      html2canvas: { scale: 2, useCORS: true, letterRendering: true },
      jsPDF: { unit: 'mm', format: 'a4', orientation: 'portrait' }
    };

    try {
      // Use html2pdf to generate and save the PDF
      await html2pdf().set(opt).from(element).save();
    } catch (error) {
      console.error("PDF Generation Error:", error);
      alert("Failed to generate PDF. Please try the Print button instead.");
    } finally {
      setIsGenerating(false);
    }
  };

  const handleReset = () => {
    if (confirm("Start a new invoice? All current data will be cleared.")) {
      setInvoiceDetails({
        date: new Date().toISOString().split('T')[0],
        invoiceNo: Math.floor(1000 + Math.random() * 9000).toString(),
      });
      setCustomer({ name: '', address: '', mobile: '' });
      setItems([{ id: '1', description: '', weight: 0, rate: 0, makingCharges: 0, amount: 0 }]);
    }
  };

  return (
    <div className="py-4 md:py-10 px-2 sm:px-4">
      <div ref={invoiceRef} className="max-w-5xl mx-auto bg-white shadow-2xl rounded-xl overflow-hidden border border-slate-200 print-container">
        
        {/* Header Section */}
        <header className="bg-amber-700 p-6 sm:p-8 text-white text-center relative">
          <div className="absolute top-0 right-0 p-4 no-print opacity-20 hover:opacity-100 transition-opacity">
            <span className="text-[10px] uppercase font-bold tracking-widest">Premium Quality</span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-extrabold uppercase tracking-widest mb-2 border-b-2 border-amber-500 inline-block pb-1">
            Manaskamana Jewellery
          </h1>
          <p className="text-base sm:text-lg font-medium">Proprietor: Goutam Shee (Prodip)</p>
          <div className="mt-4 space-y-1 text-amber-100 text-sm">
            <p className="flex items-center justify-center gap-2">
              <MapPin size={14} /> Tapan Chowrangee, Gangarampur Road, Dakshin Dinajpur
            </p>
            <p className="font-semibold tracking-wider bg-amber-800/50 inline-block px-3 py-1 rounded-md text-xs sm:text-sm">GSTIN: 19AVJPS5892D1ZW</p>
            <p className="italic text-xs">All kinds of Silver & Gold Ornaments Manufacture</p>
            <div className="flex flex-wrap items-center justify-center gap-3 sm:gap-6 mt-2 font-bold text-sm sm:text-base">
              <span className="flex items-center gap-1"><Smartphone size={16} /> 9733282081</span>
              <span className="flex items-center gap-1"><Smartphone size={16} /> 9800658800</span>
            </div>
          </div>
        </header>

        {/* Invoice Info & Customer Section */}
        <main className="p-4 sm:p-8">
          <div className="flex flex-col sm:flex-row justify-between items-start border-b border-slate-200 pb-6 mb-6 sm:pb-8 sm:mb-8 gap-6">
            <div className="flex flex-col gap-1">
              <h2 className="text-xl sm:text-2xl font-bold text-slate-800 flex items-center gap-2">
                <FileText className="text-amber-600" /> TAX INVOICE
              </h2>
              <p className="text-slate-500 text-xs sm:text-sm uppercase tracking-wider font-semibold">Legal Receipt</p>
            </div>
            
            <div className="w-full sm:w-auto flex flex-col items-start sm:items-end gap-2 bg-slate-50 p-4 rounded-lg border border-slate-100">
              <div className="flex items-center gap-2 w-full justify-between sm:justify-end">
                <label className="text-xs font-bold text-slate-500">DATE:</label>
                <input 
                  type="date" 
                  value={invoiceDetails.date}
                  onChange={(e) => setInvoiceDetails({...invoiceDetails, date: e.target.value})}
                  className="bg-transparent border-none focus:ring-0 font-medium text-slate-800 p-0 text-right cursor-pointer text-sm"
                />
              </div>
              <div className="flex items-center gap-2 w-full justify-between sm:justify-end">
                <label className="text-xs font-bold text-slate-500">INV NO:</label>
                <span className="font-mono text-amber-700 font-bold bg-amber-50 px-2 py-0.5 rounded text-sm">
                  #
                  <input 
                    type="text" 
                    value={invoiceDetails.invoiceNo}
                    onChange={(e) => setInvoiceDetails({...invoiceDetails, invoiceNo: e.target.value})}
                    className="w-16 bg-transparent border-none focus:ring-0 font-bold p-0 text-amber-700"
                  />
                </span>
              </div>
            </div>
          </div>

          {/* Customer Details Form */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-6 mb-8 sm:mb-10 no-print">
            <div className="space-y-1">
              <label className="flex items-center gap-1.5 text-[10px] font-bold text-slate-400 uppercase tracking-widest">
                <User size={12} /> Bill To
              </label>
              <input 
                type="text" 
                value={customer.name}
                onChange={(e) => setCustomer({...customer, name: e.target.value})}
                placeholder="Customer Name"
                className="w-full bg-slate-50 border-slate-200 focus:border-amber-500 focus:ring-amber-500/20 rounded-lg p-2.5 transition-all text-sm font-medium"
              />
            </div>
            <div className="space-y-1">
              <label className="flex items-center gap-1.5 text-[10px] font-bold text-slate-400 uppercase tracking-widest">
                <MapPin size={12} /> Address
              </label>
              <input 
                type="text" 
                value={customer.address}
                onChange={(e) => setCustomer({...customer, address: e.target.value})}
                placeholder="Locality, City"
                className="w-full bg-slate-50 border-slate-200 focus:border-amber-500 focus:ring-amber-500/20 rounded-lg p-2.5 transition-all text-sm font-medium"
              />
            </div>
            <div className="space-y-1">
              <label className="flex items-center gap-1.5 text-[10px] font-bold text-slate-400 uppercase tracking-widest">
                <Smartphone size={12} /> Mobile
              </label>
              <input 
                type="text" 
                value={customer.mobile}
                onChange={(e) => setCustomer({...customer, mobile: e.target.value})}
                placeholder="Phone Number"
                className="w-full bg-slate-50 border-slate-200 focus:border-amber-500 focus:ring-amber-500/20 rounded-lg p-2.5 transition-all text-sm font-medium"
              />
            </div>
          </div>

          {/* Print-only customer view */}
          <div className="hidden print:block mb-8 bg-slate-50 p-6 rounded-xl border border-slate-200">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1">
                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Billing To</p>
                <p className="text-lg font-bold text-slate-800">{customer.name || 'Cash Customer'}</p>
                <p className="text-sm text-slate-600">{customer.address || 'Local'}</p>
              </div>
              <div className="text-right space-y-1">
                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Customer Contact</p>
                <p className="text-base font-semibold text-slate-800">{customer.mobile || 'N/A'}</p>
              </div>
            </div>
          </div>

          {/* Items Table */}
          <div className="overflow-x-auto rounded-xl border border-slate-200 shadow-sm">
            <table className="w-full border-collapse">
              <thead>
                <tr className="bg-slate-800 text-white text-[10px] sm:text-xs uppercase tracking-widest">
                  <th className="p-3 text-left w-10">SL</th>
                  <th className="p-3 text-left">Description</th>
                  <th className="p-3 text-right">Net Wt</th>
                  <th className="p-3 text-right">Rate/10g</th>
                  <th className="p-3 text-right">Making</th>
                  <th className="p-3 text-right">Amount</th>
                  <th className="p-3 text-center no-print w-12"></th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {items.map((item, index) => (
                  <tr key={item.id} className="hover:bg-slate-50 transition-colors">
                    <td className="p-3 text-xs text-slate-400 font-mono">{index + 1}</td>
                    <td className="p-2 sm:p-3">
                      <select 
                        value={item.description}
                        onChange={(e) => updateItem(item.id, 'description', e.target.value)}
                        className="w-full bg-transparent border-none focus:ring-0 text-sm font-bold text-slate-800 cursor-pointer"
                      >
                        <option value="">Select Item</option>
                        {PRODUCTS.map((prod) => (
                          <option key={prod} value={prod}>{prod}</option>
                        ))}
                      </select>
                    </td>
                    <td className="p-2 sm:p-3">
                      <input 
                        type="number" 
                        step="0.001"
                        value={item.weight || ''}
                        placeholder="0.00"
                        onChange={(e) => updateItem(item.id, 'weight', e.target.value)}
                        className="w-full text-right bg-transparent border-none focus:ring-0 text-sm font-semibold text-slate-800"
                      />
                    </td>
                    <td className="p-2 sm:p-3">
                      <input 
                        type="number" 
                        value={item.rate || ''}
                        placeholder="0"
                        onChange={(e) => updateItem(item.id, 'rate', e.target.value)}
                        className="w-full text-right bg-transparent border-none focus:ring-0 text-sm font-semibold text-slate-800"
                      />
                    </td>
                    <td className="p-2 sm:p-3">
                      <input 
                        type="number" 
                        value={item.makingCharges || ''}
                        placeholder="0"
                        onChange={(e) => updateItem(item.id, 'makingCharges', e.target.value)}
                        className="w-full text-right bg-transparent border-none focus:ring-0 text-sm font-semibold text-slate-800"
                      />
                    </td>
                    <td className="p-3 text-right">
                      <span className="text-sm font-bold text-amber-700">
                        {item.amount.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                      </span>
                    </td>
                    <td className="p-3 text-center no-print">
                      <button 
                        onClick={() => removeItem(item.id)}
                        className="text-slate-300 hover:text-red-500 transition-colors p-1"
                      >
                        <Trash2 size={16} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <button 
            onClick={addItem}
            className="mt-6 flex items-center gap-2 bg-slate-800 hover:bg-black text-white px-5 py-2.5 rounded-lg text-sm font-bold no-print transition-all shadow-md active:scale-95"
          >
            <Plus size={18} /> Add New Item
          </button>

          {/* Totals Section */}
          <div className="mt-10 sm:mt-12 flex flex-col md:flex-row justify-between items-start gap-8 sm:gap-10">
            <div className="flex-1 space-y-4 w-full">
              <div className="bg-slate-50 p-4 rounded-xl border border-slate-100">
                <h4 className="text-[10px] font-bold text-slate-500 uppercase mb-2 tracking-widest">Invoice Notes</h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-[11px] text-slate-600">
                  <ul className="space-y-1 list-disc pl-4">
                    <li>Rate is per 10 grams.</li>
                    <li>CGST + SGST (3% Total).</li>
                  </ul>
                  <ul className="space-y-1 list-disc pl-4">
                    <li>Standard A4 Print format.</li>
                    <li>Weights are in Grams (g).</li>
                  </ul>
                </div>
              </div>
            </div>

            <div className="w-full md:w-80 bg-amber-50 p-6 rounded-2xl border border-amber-100 shadow-sm">
              <div className="space-y-3">
                <div className="flex justify-between items-center pb-2 border-b border-amber-200/50">
                  <span className="text-sm font-medium text-amber-800/70">Subtotal:</span>
                  <span className="font-bold text-amber-900">
                    ₹{totals.subtotal.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                  </span>
                </div>
                <div className="flex justify-between items-center text-amber-800/80">
                  <span className="text-xs font-medium">CGST (1.5%):</span>
                  <span className="text-xs font-semibold">₹{totals.cgst.toLocaleString('en-IN', { minimumFractionDigits: 2 })}</span>
                </div>
                <div className="flex justify-between items-center text-amber-800/80 pb-2 border-b border-amber-200/50">
                  <span className="text-xs font-medium">SGST (1.5%):</span>
                  <span className="text-xs font-semibold">₹{totals.sgst.toLocaleString('en-IN', { minimumFractionDigits: 2 })}</span>
                </div>
                <div className="flex flex-col pt-2">
                  <span className="text-[10px] font-bold text-amber-600 uppercase tracking-widest mb-1">Grand Total</span>
                  <div className="flex justify-between items-baseline">
                    <span className="text-lg font-black text-amber-950">TOTAL:</span>
                    <span className="text-2xl font-black text-amber-700">
                      ₹{Math.round(totals.grandTotal).toLocaleString('en-IN')}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Signatures */}
          <div className="mt-16 sm:mt-20 flex flex-col sm:flex-row justify-between items-end gap-10">
            <div className="text-[10px] text-slate-400 italic max-w-xs text-center sm:text-left">
              E.& O.E. Goods once sold will not be taken back. This is a computer generated invoice.
            </div>
            <div className="flex flex-col items-center w-full sm:w-auto">
              <div className="w-48 sm:w-56 h-px bg-slate-300 mb-2"></div>
              <p className="text-sm font-bold text-slate-800">For Manaskamana Jewellery</p>
              <p className="text-[10px] text-slate-400 uppercase tracking-widest">Authorized Signatory</p>
            </div>
          </div>
        </main>

        {/* Footer Controls */}
        <footer className="bg-slate-50 p-6 sm:p-8 flex flex-wrap gap-4 justify-center no-print border-t border-slate-200">
          <button 
            onClick={handleDownloadPDF}
            disabled={isGenerating}
            className="flex-1 sm:flex-none flex items-center justify-center gap-2 bg-amber-600 hover:bg-amber-700 disabled:bg-amber-400 text-white px-8 py-4 rounded-xl font-bold shadow-lg transition-all active:scale-95"
          >
            {isGenerating ? <Loader2 size={20} className="animate-spin" /> : <Download size={20} />}
            {isGenerating ? "Generating..." : "Download PDF"}
          </button>
          
          <button 
            onClick={handlePrint}
            className="flex-1 sm:flex-none flex items-center justify-center gap-2 bg-slate-800 hover:bg-black text-white px-8 py-4 rounded-xl font-bold shadow-lg transition-all active:scale-95"
          >
            <Printer size={20} />
            Print Direct
          </button>
          
          <button 
            onClick={handleReset}
            className="flex-1 sm:flex-none flex items-center justify-center gap-2 bg-white hover:bg-slate-100 text-slate-600 border border-slate-200 px-8 py-4 rounded-xl font-bold shadow-sm transition-all active:scale-95"
          >
            <RefreshCw size={20} />
            Reset
          </button>
        </footer>
      </div>
      
      <div className="mt-8 text-center no-print">
        <p className="text-slate-400 text-[10px] uppercase tracking-widest font-bold mb-1">
          Manaskamana Jewellery Billing Portal
        </p>
        <p className="text-slate-300 text-[10px]">
          &copy; {new Date().getFullYear()} • Powered by Secure Billing System
        </p>
      </div>
    </div>
  );
};

export default App;
