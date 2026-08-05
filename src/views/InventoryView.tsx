import React, { useState } from 'react';
import { useAppStore } from '../store';
import { Plus, MoveUp, MoveDown } from 'lucide-react';
import Modal from '../components/Modal';

export const InventoryView: React.FC = () => {
  const {
    materials, transactions, suppliers, saveMaterial, transactMaterial, saveSupplier, employees
  } = useAppStore();

  const [activeSubTab, setActiveSubTab] = useState<'materials' | 'ledger' | 'suppliers'>('materials');
  const [modalOpen, setModalOpen] = useState(false);
  const [modalType, setModalType] = useState(''); // 'material', 'transaction', 'supplier'

  // Material Form
  const [matForm, setMatForm] = useState({ id: '', sku: '', name: '', category: 'Metal', stock_quantity: 0, reorder_level: 0, unit: 'pieces', unit_cost: 0 });

  // Transaction Form
  const [txForm, setTxForm] = useState({ material_id: '', transaction_type: 'in', quantity: 0, created_by: '', remarks: '' });

  // Supplier Form
  const [supForm, setSupForm] = useState({ id: '', name: '', contact_person: '', email: '', phone: '', address: '', material_categories: [] as string[] });
  const [supCatString, setSupCatString] = useState('');

  const handleMaterialSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await saveMaterial(matForm);
    setModalOpen(false);
    setMatForm({ id: '', sku: '', name: '', category: 'Metal', stock_quantity: 0, reorder_level: 0, unit: 'pieces', unit_cost: 0 });
  };

  const handleTransactionSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!txForm.material_id || txForm.quantity <= 0) return;
    
    await transactMaterial({
      material_id: txForm.material_id,
      transaction_type: txForm.transaction_type,
      quantity: Number(txForm.quantity),
      created_by: txForm.created_by || null,
      reference_type: 'adjustment'
    });
    
    setModalOpen(false);
    setTxForm({ material_id: '', transaction_type: 'in', quantity: 0, created_by: '', remarks: '' });
  };

  const handleSupplierSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const cats = supCatString.split(',').map(c => c.trim()).filter(Boolean);
    await saveSupplier({
      ...supForm,
      material_categories: cats
    });
    setModalOpen(false);
    setSupForm({ id: '', name: '', contact_person: '', email: '', phone: '', address: '', material_categories: [] });
    setSupCatString('');
  };

  return (
    <div className="flex-column gap-20">
      <div className="flex-between">
        <div>
          <h2 style={{ fontFamily: 'var(--font-heading)' }}>Raw Materials & Inventory</h2>
          <p className="page-subtitle">Track procurement, suppliers, adjust stock balances, and monitor material transactions</p>
        </div>
        <div style={{ display: 'flex', gap: '8px' }}>
          {(['materials', 'ledger', 'suppliers'] as const).map(tab => (
            <button
              key={tab}
              className={`btn ${activeSubTab === tab ? 'btn-primary' : 'btn-secondary'} btn-sm`}
              onClick={() => setActiveSubTab(tab)}
            >
              {tab.toUpperCase()}
            </button>
          ))}
        </div>
      </div>

      {activeSubTab === 'materials' && (
        <div className="glass-panel">
          <div className="flex-between mb-20">
            <h3>Inventory Stock Balances</h3>
            <div style={{ display: 'flex', gap: '8px' }}>
              <button className="btn btn-secondary btn-sm" onClick={() => { setModalType('transaction'); setModalOpen(true); }}>
                Log Stock Transaction
              </button>
              <button className="btn btn-primary btn-sm" onClick={() => { setModalType('material'); setModalOpen(true); }}>
                <Plus size={16} /> Add Material
              </button>
            </div>
          </div>

          <div className="table-container">
            <table className="custom-table">
              <thead>
                <tr>
                  <th>SKU Code</th>
                  <th>Material Name</th>
                  <th>Category</th>
                  <th>Unit Cost</th>
                  <th>Stock Quantity</th>
                  <th>Reorder Limit</th>
                  <th>Status</th>
                  <th style={{ textAlign: 'right' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {materials.map(mat => {
                  const isShortage = Number(mat.stock_quantity) <= Number(mat.reorder_level);
                  return (
                    <tr key={mat.id}>
                      <td style={{ fontFamily: 'var(--font-mono)', fontWeight: '600' }}>{mat.sku}</td>
                      <td style={{ fontWeight: '600' }}>{mat.name}</td>
                      <td>{mat.category}</td>
                      <td style={{ fontWeight: '700', color: 'var(--color-primary)' }}>
                        ₹{Number(mat.unit_cost || 0).toFixed(2)} / {mat.unit}
                      </td>
                      <td>{mat.stock_quantity} {mat.unit}</td>
                      <td>{mat.reorder_level} {mat.unit}</td>
                      <td>
                        <span className={`badge ${isShortage ? 'badge-danger' : 'badge-success'}`}>
                          {isShortage ? 'Shortage Warning' : 'In Stock'}
                        </span>
                      </td>
                      <td style={{ textAlign: 'right' }}>
                        <button className="btn btn-secondary btn-sm" onClick={() => {
                          setMatForm(mat);
                          setModalType('material');
                          setModalOpen(true);
                        }}>Edit</button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {activeSubTab === 'ledger' && (
        <div className="glass-panel">
          <div className="panel-title">
            <h3>Material Transaction Ledger</h3>
            <span className="page-subtitle">Historical records of stock movement</span>
          </div>

          <div className="table-container">
            <table className="custom-table">
              <thead>
                <tr>
                  <th>Timestamp</th>
                  <th>Material SKU</th>
                  <th>Material</th>
                  <th>Transaction Type</th>
                  <th>Quantity</th>
                  <th>Updated By</th>
                </tr>
              </thead>
              <tbody>
                {transactions.map(tx => (
                  <tr key={tx.id}>
                    <td>{new Date(tx.created_at).toLocaleString()}</td>
                    <td style={{ fontFamily: 'var(--font-mono)' }}>{tx.materials?.sku}</td>
                    <td style={{ fontWeight: '600' }}>{tx.materials?.name}</td>
                    <td>
                      <span className={`badge ${tx.transaction_type === 'in' ? 'badge-success' : 'badge-danger'}`}>
                        {tx.transaction_type === 'in' ? <MoveUp size={10} /> : <MoveDown size={10} />}
                        {tx.transaction_type}
                      </span>
                    </td>
                    <td>{tx.quantity}</td>
                    <td>{tx.profiles?.name || 'System Auto'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {activeSubTab === 'suppliers' && (
        <div className="glass-panel">
          <div className="flex-between mb-20">
            <h3>Supplier Index</h3>
            <button className="btn btn-primary btn-sm" onClick={() => { setModalType('supplier'); setModalOpen(true); }}>
              <Plus size={16} /> Register Supplier
            </button>
          </div>

          <div className="table-container">
            <table className="custom-table">
              <thead>
                <tr>
                  <th>Supplier Name</th>
                  <th>Contact Person</th>
                  <th>Email</th>
                  <th>Phone</th>
                  <th>Address</th>
                  <th>Categories</th>
                  <th style={{ textAlign: 'right' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {suppliers.map(sup => (
                  <tr key={sup.id}>
                    <td style={{ fontWeight: '600' }}>{sup.name}</td>
                    <td>{sup.contact_person || 'N/A'}</td>
                    <td>{sup.email || 'N/A'}</td>
                    <td>{sup.phone || 'N/A'}</td>
                    <td>{sup.address || 'N/A'}</td>
                    <td>
                      <div style={{ display: 'flex', gap: '4px' }}>
                        {sup.material_categories?.map((c: string) => (
                          <span key={c} className="badge badge-info" style={{ fontSize: '10px' }}>{c}</span>
                        ))}
                      </div>
                    </td>
                    <td style={{ textAlign: 'right' }}>
                      <button className="btn btn-secondary btn-sm" onClick={() => {
                        setSupForm(sup);
                        setSupCatString(sup.material_categories?.join(', ') || '');
                        setModalType('supplier');
                        setModalOpen(true);
                      }}>Edit</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* INVENTORY FORMS MODALS */}
      
      {/* Material Modal */}
      <Modal isOpen={modalOpen && modalType === 'material'} onClose={() => setModalOpen(false)} title={`${matForm.id ? 'Edit' : 'Add'} Raw Material`}>
        <form onSubmit={handleMaterialSubmit} className="flex-column gap-20">
          <div className="form-row">
            <div className="form-group">
              <label className="form-label">Material SKU Code</label>
              <input type="text" className="form-input" required placeholder="MAT-GLD-1G" value={matForm.sku} onChange={(e) => setMatForm({ ...matForm, sku: e.target.value })} />
            </div>
            <div className="form-group">
              <label className="form-label">Material Name</label>
              <input type="text" className="form-input" required value={matForm.name} onChange={(e) => setMatForm({ ...matForm, name: e.target.value })} />
            </div>
          </div>
          <div className="form-row">
            <div className="form-group">
              <label className="form-label">Category</label>
              <select className="form-select" value={matForm.category} onChange={(e) => setMatForm({ ...matForm, category: e.target.value })}>
                <option value="Metal">Metal / Alloy Base</option>
                <option value="Stone">Stone / Crystal</option>
                <option value="Accessory">Accessory Finding</option>
                <option value="Packaging">Packaging Material</option>
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">Unit of Measure</label>
              <input type="text" className="form-input" placeholder="grams, pieces, packs" value={matForm.unit} onChange={(e) => setMatForm({ ...matForm, unit: e.target.value })} />
            </div>
            <div className="form-group">
              <label className="form-label">Unit Cost (₹)</label>
              <input type="number" step="any" required min="0" className="form-input" placeholder="e.g. 350" value={matForm.unit_cost || ''} onChange={(e) => setMatForm({ ...matForm, unit_cost: Number(e.target.value) })} />
            </div>
          </div>
          <div className="form-row">
            <div className="form-group">
              <label className="form-label">Initial Stock Level</label>
              <input type="number" step="any" className="form-input" value={matForm.stock_quantity} onChange={(e) => setMatForm({ ...matForm, stock_quantity: Number(e.target.value) })} />
            </div>
            <div className="form-group">
              <label className="form-label">Reorder Level Threshold</label>
              <input type="number" step="any" className="form-input" value={matForm.reorder_level} onChange={(e) => setMatForm({ ...matForm, reorder_level: Number(e.target.value) })} />
            </div>
          </div>
          <button type="submit" className="btn btn-primary">Save Material</button>
        </form>
      </Modal>

      {/* Transaction Modal */}
      <Modal isOpen={modalOpen && modalType === 'transaction'} onClose={() => setModalOpen(false)} title="Log Stock Adjustment">
        <form onSubmit={handleTransactionSubmit} className="flex-column gap-20">
          <div className="form-group">
            <label className="form-label">Select Raw Material</label>
            <select className="form-select" required value={txForm.material_id} onChange={(e) => setTxForm({ ...txForm, material_id: e.target.value })}>
              <option value="">-- Choose Material --</option>
              {materials.map(m => (
                <option key={m.id} value={m.id}>{m.name} ({m.sku}) - Cur: {m.stock_quantity} {m.unit}</option>
              ))}
            </select>
          </div>
          <div className="form-row">
            <div className="form-group">
              <label className="form-label">Action</label>
              <select className="form-select" value={txForm.transaction_type} onChange={(e) => setTxForm({ ...txForm, transaction_type: e.target.value })}>
                <option value="in">Restock / Addition (+)</option>
                <option value="out">Usage / Reduction (-)</option>
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">Quantity</label>
              <input type="number" step="any" className="form-input" required min="0.001" value={txForm.quantity} onChange={(e) => setTxForm({ ...txForm, quantity: Number(e.target.value) })} />
            </div>
          </div>
          <div className="form-group">
            <label className="form-label">Logged By</label>
            <select className="form-select" value={txForm.created_by} onChange={(e) => setTxForm({ ...txForm, created_by: e.target.value })}>
              <option value="">-- Select Employee --</option>
              {employees.map(emp => (
                <option key={emp.id} value={emp.id}>{emp.name}</option>
              ))}
            </select>
          </div>
          <button type="submit" className="btn btn-primary">Submit Stock Adjustment</button>
        </form>
      </Modal>

      {/* Supplier Modal */}
      <Modal isOpen={modalOpen && modalType === 'supplier'} onClose={() => setModalOpen(false)} title={`${supForm.id ? 'Edit' : 'Register'} Supplier`}>
        <form onSubmit={handleSupplierSubmit} className="flex-column gap-20">
          <div className="form-group">
            <label className="form-label">Supplier Company Name</label>
            <input type="text" className="form-input" required value={supForm.name} onChange={(e) => setSupForm({ ...supForm, name: e.target.value })} />
          </div>
          <div className="form-row">
            <div className="form-group">
              <label className="form-label">Contact Person</label>
              <input type="text" className="form-input" value={supForm.contact_person} onChange={(e) => setSupForm({ ...supForm, contact_person: e.target.value })} />
            </div>
            <div className="form-group">
              <label className="form-label">Phone Number</label>
              <input type="text" className="form-input" value={supForm.phone} onChange={(e) => setSupForm({ ...supForm, phone: e.target.value })} />
            </div>
          </div>
          <div className="form-row">
            <div className="form-group">
              <label className="form-label">Email Address</label>
              <input type="email" className="form-input" value={supForm.email} onChange={(e) => setSupForm({ ...supForm, email: e.target.value })} />
            </div>
            <div className="form-group">
              <label className="form-label">Address</label>
              <input type="text" className="form-input" value={supForm.address} onChange={(e) => setSupForm({ ...supForm, address: e.target.value })} />
            </div>
          </div>
          <div className="form-group">
            <label className="form-label">Material Categories Supplied (Comma separated)</label>
            <input type="text" className="form-input" placeholder="Metal, Stones, Beads" value={supCatString} onChange={(e) => setSupCatString(e.target.value)} />
          </div>
          <button type="submit" className="btn btn-primary">Register Supplier</button>
        </form>
      </Modal>
    </div>
  );
};
export default InventoryView;
