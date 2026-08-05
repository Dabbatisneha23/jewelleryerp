import React, { useState } from 'react';
import { useAppStore } from '../store';
import { Plus, Search, Trash2 } from 'lucide-react';
import Modal from '../components/Modal';

export const OrderView: React.FC = () => {
  const {
    orders, customers, products, categories, statuses, workflows, jobs, departments, employees, materials,
    createOrder, saveCustomer, saveProduct, advanceJob, deleteProduct, deleteOrder, loggedInUser
  } = useAppStore();

  const [notification, setNotification] = useState<{ message: string; type: 'success' | 'info' | 'warning' } | null>(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [modalType, setModalType] = useState(''); // 'order', 'customer', 'product'
  const [searchQuery, setSearchQuery] = useState('');
  const [invoiceOrder, setInvoiceOrder] = useState<any | null>(null);
  const [tagItem, setTagItem] = useState<any | null>(null);
  const [selectedOrderDetails, setSelectedOrderDetails] = useState<any | null>(null);
  const [isEditOrderMode, setIsEditOrderMode] = useState(false);
  
  const [activeTab, setActiveTab] = useState<'orders' | 'catalog'>('orders');
  const [editingProduct, setEditingProduct] = useState<any | null>(null);
  const isAdmin = loggedInUser?.role === 'Super Admin';

  // Job Assignment States
  const [assignModalOpen, setAssignModalOpen] = useState(false);
  const [activeAssignJob, setActiveAssignJob] = useState<any | null>(null);
  const [activeAssignStep, setActiveAssignStep] = useState<any | null>(null);
  const [activeAssignItem, setActiveAssignItem] = useState<any | null>(null);
  const [selectedAssignEmpId, setSelectedAssignEmpId] = useState('');

  // Order Form State
  const [selectedCustomerId, setSelectedCustomerId] = useState('');
  const [targetDeliveryDate, setTargetDeliveryDate] = useState('');
  const [notes, setNotes] = useState('');
  const [orderItems, setOrderItems] = useState<any[]>([]);

  // Item form state
  const [selectedProductId, setSelectedProductId] = useState('');
  const [quantity, setQuantity] = useState(1);
  const [customSpecs, setCustomSpecs] = useState<any>({});
  const [profitMargin, setProfitMargin] = useState<number>(35);
  const [manualPrice, setManualPrice] = useState<string>('');

  // Customer Form State
  const [custForm, setCustForm] = useState({ name: '', email: '', phone: '', address: '', design_preferences: '' });

  // Product Form State
  const [prodForm, setProdForm] = useState({ sku: '', name: '', category_id: '', workflow_id: '', description: '', specifications: {}, labour_cost: 0 });
  const [prodBom, setProdBom] = useState<{ material_id: string; quantity: number }[]>([]);
  const [tempMaterialId, setTempMaterialId] = useState('');
  const [tempQty, setTempQty] = useState<number>(0);

  const activeProduct = products.find(p => p.id === selectedProductId);
  const activeProductCategory = activeProduct ? categories.find(c => c.id === activeProduct.category_id) : null;

  // Handle product change in order item form
  const handleProductChange = (productId: string) => {
    setSelectedProductId(productId);
    const prod = products.find(p => p.id === productId);
    if (prod) {
      const cat = categories.find(c => c.id === prod.category_id);
      if (cat) {
        // Pre-populate empty spec object based on schema
        const initialSpecs: any = {};
        cat.dynamic_fields_schema.forEach((f: any) => {
          initialSpecs[f.name] = f.type === 'number' ? '' : f.type === 'select' ? f.options[0] : '';
        });
        setCustomSpecs(initialSpecs);
      }
    }
  };

  const addItemToOrder = () => {
    if (!selectedProductId || quantity <= 0) return;
    const prod = products.find(p => p.id === selectedProductId);
    if (!prod) return;

    const bomCost = prod.bom ? prod.bom.reduce((sum: number, bItem: any) => {
      const mat = materials.find(m => m.id === bItem.material_id);
      return sum + (Number(mat?.unit_cost || 0) * bItem.quantity);
    }, 0) : 0;
    const labourCost = Number(prod.labour_cost || 0);
    const totalMfgCost = bomCost + labourCost;

    const unitPrice = manualPrice ? Number(manualPrice) : (totalMfgCost * (1 + profitMargin / 100));

    setOrderItems([
      ...orderItems,
      {
        product_id: selectedProductId,
        productName: prod.name,
        sku: prod.sku,
        quantity,
        custom_specifications: customSpecs,
        unit_price: unitPrice
      }
    ]);

    // Reset item subform
    setSelectedProductId('');
    setQuantity(1);
    setCustomSpecs({});
    setProfitMargin(35);
    setManualPrice('');
  };

  const removeOrderItem = (index: number) => {
    const updated = [...orderItems];
    updated.splice(index, 1);
    setOrderItems(updated);
  };

  const [formError, setFormError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleOrderSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');

    if (!selectedCustomerId) {
      setFormError('Please select a customer profile.');
      return;
    }

    let finalItems = [...orderItems];

    // Auto-include currently selected product if Add Item was not clicked yet
    if (finalItems.length === 0 && selectedProductId) {
      const prod = products.find(p => p.id === selectedProductId);
      if (prod) {
        const bomCost = prod.bom ? prod.bom.reduce((sum: number, bItem: any) => {
          const mat = materials.find(m => m.id === bItem.material_id);
          return sum + (Number(mat?.unit_cost || 0) * bItem.quantity);
        }, 0) : 0;
        const labourCost = Number(prod.labour_cost || 0);
        const totalMfgCost = bomCost + labourCost;
        const unitPrice = manualPrice ? Number(manualPrice) : (totalMfgCost * (1 + profitMargin / 100));

        finalItems.push({
          product_id: selectedProductId,
          productName: prod.name,
          sku: prod.sku,
          quantity,
          custom_specifications: customSpecs,
          unit_price: unitPrice
        });
      }
    }

    if (finalItems.length === 0) {
      setFormError('Please select a product design template to include at least one item.');
      return;
    }

    setIsSubmitting(true);
    try {
      const activeStatus = statuses.find(s => s.entity_type === 'order' && s.name === 'In Production') || 
                           statuses.find(s => s.entity_type === 'order') || 
                           statuses[0];

      const totalAmount = finalItems.reduce((sum, item) => sum + (item.unit_price * item.quantity), 0);

      const newOrder = {
        order_number: `ORD-2026-${Math.floor(1000 + Math.random() * 9000)}`,
        customer_id: selectedCustomerId,
        order_date: new Date().toISOString().split('T')[0],
        target_delivery_date: targetDeliveryDate,
        status_id: activeStatus?.id || null,
        notes,
        total_amount: totalAmount
      };

      const savedOrder = await createOrder(newOrder, finalItems);
      setModalOpen(false);

      if (savedOrder && savedOrder.status_id === 's-5') {
        setNotification({
          message: `⚠️ Order ${savedOrder.order_number} has been created and placed ON HOLD due to raw material stock shortages. Production will release automatically when stock is replenished.`,
          type: 'warning'
        });
      } else {
        setNotification({
          message: `✅ Order ${savedOrder?.order_number || 'New Order'} submitted and routed to production successfully!`,
          type: 'success'
        });
      }

      // Reset Form
      setSelectedCustomerId('');
      setTargetDeliveryDate('');
      setNotes('');
      setOrderItems([]);
      setSelectedProductId('');
      setCustomSpecs({});
      setQuantity(1);
      setProfitMargin(35);
      setManualPrice('');
    } catch (err: any) {
      setFormError(err.message || 'Failed to submit order.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleEditOrderSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedOrderDetails) return;

    if (!selectedCustomerId) {
      alert('Please select a customer profile.');
      return;
    }

    let finalItems = [...orderItems];
    if (finalItems.length === 0) {
      alert('Please include at least one item in the order.');
      return;
    }

    try {
      setIsSubmitting(true);
      const totalAmount = finalItems.reduce((sum, item) => sum + (item.unit_price * item.quantity), 0);
      
      const updatedOrder = {
        ...selectedOrderDetails,
        customer_id: selectedCustomerId,
        target_delivery_date: targetDeliveryDate,
        notes,
        total_amount: totalAmount
      };

      const saved = await createOrder(updatedOrder, finalItems);
      
      // Update state
      setSelectedOrderDetails(saved);
      setIsEditOrderMode(false);
      
      setNotification({
        message: '✅ Order updated successfully!',
        type: 'success'
      });
    } catch (err: any) {
      alert(`Error updating order: ${err.message}`);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleOpenAssignModal = (job: any, step: any, item: any) => {
    setActiveAssignJob(job);
    setActiveAssignStep(step);
    setActiveAssignItem(item);
    setSelectedAssignEmpId(job?.assigned_employee_id || '');
    setAssignModalOpen(true);
  };

  const handleSaveAssignment = async () => {
    if (!activeAssignJob) return;
    try {
      await advanceJob(
        activeAssignJob.id,
        activeAssignJob.status,
        'Supervisor updated operator assignment',
        selectedAssignEmpId || undefined
      );
      setAssignModalOpen(false);
      setNotification({
        message: '✅ Operator assigned and updated successfully!',
        type: 'success'
      });
    } catch (e: any) {
      alert(`Failed to save assignment: ${e.message}`);
    }
  };

  const handleAutoAssign = () => {
    if (!activeAssignStep) return;
    const deptEmps = employees.filter(e => e.department_id === activeAssignStep.department_id && e.status === 'active');
    if (deptEmps.length === 0) {
      alert('No active employees found in this department to assign.');
      return;
    }
    
    const matchingEmps = deptEmps.filter(e => {
      const deptName = departments.find(d => d.id === activeAssignStep.department_id)?.name || '';
      return e.skills?.some((s: string) => 
        s.toLowerCase().includes(deptName.toLowerCase()) || 
        deptName.toLowerCase().includes(s.toLowerCase())
      );
    });

    const candidates = matchingEmps.length > 0 ? matchingEmps : deptEmps;

    const activeJobs = jobs.filter(j => j.status === 'pending' || j.status === 'in_progress' || j.status === 'rework');
    let bestCandidate = candidates[0];
    let minLoad = Infinity;

    candidates.forEach(c => {
      const count = activeJobs.filter(j => j.assigned_employee_id === c.id).length;
      const isCheckedIn = c.is_checked_in;
      const weight = count - (isCheckedIn ? 2 : 0);
      if (weight < minLoad) {
        minLoad = weight;
        bestCandidate = c;
      }
    });

    if (bestCandidate) {
      setSelectedAssignEmpId(bestCandidate.id);
    }
  };

  const handleCustomerSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await saveCustomer(custForm);
    setModalOpen(false);
    setCustForm({ name: '', email: '', phone: '', address: '', design_preferences: '' });
  };

  const handleProductSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await saveProduct({ 
      ...prodForm, 
      id: editingProduct?.id || undefined,
      bom: prodBom 
    });
    setModalOpen(false);
    setEditingProduct(null);
    setProdForm({ sku: '', name: '', category_id: '', workflow_id: '', description: '', specifications: {}, labour_cost: 0 });
    setProdBom([]);
    setTempMaterialId('');
    setTempQty(0);
  };

  // Filter orders
  const filteredOrders = orders.filter(o => 
    o.order_number?.toLowerCase().includes(searchQuery.toLowerCase()) ||
    o.customers?.name?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="flex-column gap-20">
      {notification && (
        <div className="glass-panel" style={{
          padding: '16px 20px', 
          backgroundColor: notification.type === 'success' ? 'rgba(16, 185, 129, 0.15)' : 'rgba(245, 158, 11, 0.15)',
          borderColor: notification.type === 'success' ? 'var(--color-success)' : '#f59e0b',
          color: '#fff',
          borderRadius: '8px',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          border: '1px solid'
        }}>
          <span style={{ fontSize: '13px', fontWeight: '600' }}>{notification.message}</span>
          <button className="btn btn-secondary btn-sm" onClick={() => setNotification(null)}>Dismiss</button>
        </div>
      )}
      {/* Top Header Actions */}
      <div className="flex-between">
        <div>
          <h2 style={{ fontFamily: 'var(--font-heading)' }}>Order Pipeline & Catalog</h2>
          <p className="page-subtitle">Process customer intakes, design configurations, and lifecycle status</p>
        </div>
        <div style={{ display: 'flex', gap: '8px' }}>
          {isAdmin && (
            <>
              <button className="btn btn-secondary btn-sm" onClick={() => { setModalType('customer'); setModalOpen(true); }}>
                + New Customer
              </button>
              <button className="btn btn-secondary btn-sm" onClick={() => { setModalType('product'); setModalOpen(true); }}>
                + New Product Design
              </button>
              <button className="btn btn-primary btn-sm" onClick={() => { setModalType('order'); setModalOpen(true); }}>
                <Plus size={16} /> New Customer Order
              </button>
            </>
          )}
        </div>
      </div>

      {/* Tab Switcher */}
      <div className="subtab-container">
        <button 
          style={{
            padding: '12px 24px',
            backgroundColor: 'transparent',
            border: 'none',
            borderBottom: activeTab === 'orders' ? '3px solid var(--color-primary)' : 'none',
            color: activeTab === 'orders' ? 'var(--color-primary)' : 'var(--text-muted)',
            fontWeight: '800',
            fontSize: '14px',
            cursor: 'pointer',
            flexShrink: 0
          }}
          onClick={() => setActiveTab('orders')}
        >
          Orders Pipeline ({orders.length})
        </button>
        <button 
          style={{
            padding: '12px 24px',
            backgroundColor: 'transparent',
            border: 'none',
            borderBottom: activeTab === 'catalog' ? '3px solid var(--color-primary)' : 'none',
            color: activeTab === 'catalog' ? 'var(--color-primary)' : 'var(--text-muted)',
            fontWeight: '800',
            fontSize: '14px',
            cursor: 'pointer',
            flexShrink: 0
          }}
          onClick={() => setActiveTab('catalog')}
        >
          Design Catalog ({products.length})
        </button>
      </div>

      {/* Search Filter and Table list */}
      <div className="glass-panel">
        {activeTab === 'orders' ? (
          <>
            <div className="flex-between mb-20" style={{ gap: '16px' }}>
              <div style={{ position: 'relative', flexGrow: 1 }}>
                <Search size={16} style={{ position: 'absolute', left: '12px', top: '12px', color: 'var(--text-muted)' }} />
                <input
                  type="text"
                  className="form-input"
                  style={{ paddingLeft: '36px' }}
                  placeholder="Search by Order # or Customer Name..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
              </div>
            </div>

            <div className="table-container">
              {filteredOrders.length === 0 ? (
                <div className="flex-center" style={{ padding: '40px', color: 'var(--text-muted)' }}>
                  No orders found matching search criteria.
                </div>
              ) : (
                <table className="custom-table">
                  <thead>
                    <tr>
                      <th style={{ width: '32px' }}></th>
                      <th>Order Number</th>
                      <th>Customer</th>
                      <th>Date Placed</th>
                      <th>Delivery Target</th>
                      <th>Items Ordered</th>
                      <th>Current State</th>
                      <th>Total Amount</th>
                      <th style={{ textAlign: 'right' }}>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredOrders.map(order => (
                      <tr 
                        key={order.id}
                        onClick={() => setSelectedOrderDetails(order)}
                        style={{ cursor: 'pointer', transition: 'background-color 0.2s' }}
                      >
                        <td style={{ color: 'var(--color-primary)', fontWeight: 'bold', fontSize: '11px', textAlign: 'center', width: '32px' }}>
                          📄
                        </td>
                        <td style={{ fontFamily: 'var(--font-mono)', fontWeight: '700' }}>
                          {order.order_number}
                          {order.status_id === 's-5' && (
                            <span style={{ 
                              marginLeft: '8px', 
                              padding: '2px 6px', 
                              backgroundColor: 'rgba(245, 158, 11, 0.15)', 
                              color: '#f59e0b', 
                              border: '1px solid #f59e0b', 
                              borderRadius: '4px',
                              fontSize: '10px',
                              fontWeight: '600',
                              cursor: 'help'
                            }} title="On Hold: Material Shortage">
                              ⚠️ Hold
                            </span>
                          )}
                        </td>
                        <td style={{ fontWeight: '600' }}>{order.customers?.name || 'Walk-in Customer'}</td>
                        <td>{order.order_date}</td>
                        <td>{order.target_delivery_date || 'Urgent'}</td>
                        <td>
                          <div className="flex-column" style={{ fontSize: '12px' }}>
                            {order.order_items?.map((item: any) => (
                              <div key={item.id} style={{ display: 'flex', justifyContent: 'space-between', gap: '8px' }}>
                                <span>&bull; {item.products?.name} (x{item.quantity})</span>
                                <span style={{ color: 'var(--text-muted)', fontSize: '10px' }}>
                                  {Object.entries(item.custom_specifications || {}).map(([k, v]) => `${k}:${v}`).join(', ')}
                                </span>
                              </div>
                            ))}
                          </div>
                        </td>
                        <td>
                          <span className="badge" style={{ 
                            backgroundColor: `${order.statuses?.color_code}20`, 
                            color: order.statuses?.color_code 
                          }}>
                            {order.statuses?.name || 'In Production'}
                          </span>
                        </td>
                        <td style={{ fontWeight: '700', color: 'var(--color-success)' }}>
                          ₹{Number(order.total_amount || 0).toFixed(2)}
                        </td>
                        <td style={{ textAlign: 'right' }} onClick={(e) => e.stopPropagation()}>
                          <div style={{ display: 'flex', gap: '6px', justifyContent: 'flex-end' }}>
                            <button className="btn btn-secondary btn-sm" onClick={() => setSelectedOrderDetails(order)} title="View full order details popup">
                              👁️ View
                            </button>
                            {isAdmin && (
                              <button 
                                className="btn btn-danger btn-sm" 
                                onClick={async () => {
                                  if (confirm('Are you sure you want to delete/cancel this order? This will remove all associated jobs.')) {
                                    await deleteOrder(order.id);
                                    setNotification({
                                      message: '✅ Order deleted successfully!',
                                      type: 'success'
                                    });
                                  }
                                }}
                              >
                                Delete
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          </>
        ) : (
          <div className="table-container">
        {products.length === 0 ? (
          <div className="flex-center" style={{ padding: '40px', color: 'var(--text-muted)' }}>
            No product designs registered in catalog templates.
          </div>
        ) : (
          <table className="custom-table">
            <thead>
              <tr>
                <th>SKU Code</th>
                <th>Design Name</th>
                <th>Category</th>
                <th>Labor Cost</th>
                <th>Manufacturing Pipeline</th>
                {isAdmin && <th style={{ textAlign: 'right' }}>Actions</th>}
              </tr>
            </thead>
            <tbody>
              {products.map(prod => {
                const cat = categories.find(c => c.id === prod.category_id);
                const wf = workflows.find(w => w.id === prod.workflow_id);
                return (
                  <tr key={prod.id}>
                    <td style={{ fontFamily: 'var(--font-mono)', fontWeight: '700' }}>{prod.sku}</td>
                    <td style={{ fontWeight: '600' }}>{prod.name}</td>
                    <td>{cat?.name || 'Uncategorized'}</td>
                    <td>₹{Number(prod.labour_cost || 0).toFixed(2)}</td>
                    <td>{wf?.name || 'No Pipeline'}</td>
                    {isAdmin && (
                      <td style={{ textAlign: 'right' }}>
                        <div style={{ display: 'flex', gap: '6px', justifyContent: 'flex-end' }}>
                          <button 
                            className="btn btn-secondary btn-sm" 
                            onClick={() => {
                              setProdForm({
                                sku: prod.sku,
                                name: prod.name,
                                category_id: prod.category_id,
                                workflow_id: prod.workflow_id,
                                description: prod.description || '',
                                specifications: prod.specifications || {},
                                labour_cost: prod.labour_cost || 0
                              });
                              setProdBom(prod.bom || []);
                              setEditingProduct(prod);
                              setModalType('product');
                              setModalOpen(true);
                            }}
                          >
                            Edit
                          </button>
                          <button 
                            className="btn btn-danger btn-sm" 
                            onClick={async () => {
                              if (confirm('Are you sure you want to delete this product template from the catalog?')) {
                                await deleteProduct(prod.id);
                                setNotification({
                                  message: '✅ Product deleted from catalog!',
                                  type: 'success'
                                });
                              }
                            }}
                          >
                            Delete
                          </button>
                        </div>
                      </td>
                    )}
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>
    )}
  </div>

      {/* DYNAMIC INTAKE FORM MODAL */}
      <Modal isOpen={modalOpen && modalType === 'order'} onClose={() => setModalOpen(false)} title="New Customer Order Intake">
        <form onSubmit={handleOrderSubmit} className="flex-column gap-20">
          <div className="form-group">
            <label className="form-label">Select Customer Profile</label>
            <select className="form-select" required value={selectedCustomerId} onChange={(e) => setSelectedCustomerId(e.target.value)}>
              <option value="">-- Choose Customer --</option>
              {customers.map(c => (
                <option key={c.id} value={c.id}>{c.name} ({c.phone})</option>
              ))}
            </select>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label className="form-label">Target Delivery Date</label>
              <input type="date" className="form-input" required value={targetDeliveryDate} onChange={(e) => setTargetDeliveryDate(e.target.value)} />
            </div>
            <div className="form-group">
              <label className="form-label">Order Notes / Instructions</label>
              <input type="text" className="form-input" placeholder="Special high polish gilding..." value={notes} onChange={(e) => setNotes(e.target.value)} />
            </div>
          </div>

          {/* Items addition panel */}
          <div style={{ borderTop: '1px solid var(--border-color)', paddingTop: '16px' }} className="flex-column gap-10">
            <h4>Configure Items to Manufacture</h4>
            
            {/* Added list */}
            {orderItems.map((item, idx) => (
              <div key={idx} className="sequence-item">
                <div>
                  <strong>{item.productName}</strong> <span style={{ color: 'var(--text-secondary)' }}>x{item.quantity}</span>
                  <div style={{ fontSize: '11px', color: 'var(--text-muted)' }}>
                    Specs: {Object.entries(item.custom_specifications || {}).map(([k, v]) => `${k}: ${v}`).join(' | ')}
                  </div>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '15px' }}>
                  <span style={{ fontSize: '13px', fontWeight: '700', color: 'var(--color-success)' }}>
                    ₹{(Number(item.unit_price || 0) * item.quantity).toFixed(2)}
                  </span>
                  <button type="button" className="btn btn-secondary btn-sm" onClick={() => removeOrderItem(idx)}>
                    <Trash2 size={12} style={{ color: 'var(--color-danger)' }} />
                  </button>
                </div>
              </div>
            ))}

            {/* Custom spec inputs (DYNAMIC BY PRODUCT CATEGORY) */}
            <div style={{ backgroundColor: 'var(--bg-tertiary)', padding: '16px', borderRadius: '8px' }} className="flex-column gap-10">
              <div className="form-row">
                <div className="form-group">
                  <label className="form-label">Product Design</label>
                  <select className="form-select" value={selectedProductId} onChange={(e) => handleProductChange(e.target.value)}>
                    <option value="">-- Select Design template --</option>
                    {products.map(p => (
                      <option key={p.id} value={p.id}>{p.name} ({p.sku})</option>
                    ))}
                  </select>
                </div>
                <div className="form-group">
                  <label className="form-label">Batch Qty</label>
                  <input type="number" min="1" className="form-input" value={quantity} onChange={(e) => setQuantity(Number(e.target.value))} />
                </div>
              </div>
              {/* Dynamic specs inputs loaded from Category JSON Schema */}
              {activeProductCategory && (
                <div style={{ borderTop: '1px dashed var(--border-color)', paddingTop: '10px' }}>
                  <span style={{ fontSize: '11px', fontWeight: '700', textTransform: 'uppercase', color: 'var(--color-primary)' }}>
                    Dynamic specifications for {activeProductCategory.name}:
                  </span>
                  <div className="form-row" style={{ marginTop: '10px' }}>
                    {activeProductCategory.dynamic_fields_schema.map((field: any) => (
                      <div key={field.name} className="form-group">
                        <label className="form-label">{field.label}</label>
                        {field.type === 'select' ? (
                          <select
                            className="form-select"
                            value={customSpecs[field.name] || ''}
                            onChange={(e) => setCustomSpecs({ ...customSpecs, [field.name]: e.target.value })}
                          >
                            {field.options?.map((o: string) => (
                              <option key={o} value={o}>{o}</option>
                            ))}
                          </select>
                        ) : (
                          <input
                            type={field.type === 'number' ? 'number' : 'text'}
                            className="form-input"
                            required={field.required}
                            value={customSpecs[field.name] || ''}
                            onChange={(e) => setCustomSpecs({ ...customSpecs, [field.name]: e.target.value })}
                          />
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* BOM Costing & Profit Margin Panel */}
              {(() => {
                const prod = products.find(p => p.id === selectedProductId);
                if (!prod) return null;

                const bomItems = prod.bom || [];
                const bomCost = bomItems.reduce((sum: number, bItem: any) => {
                  const mat = materials.find(m => m.id === bItem.material_id);
                  return sum + (Number(mat?.unit_cost || 0) * bItem.quantity);
                }, 0);
                const labourCost = Number(prod.labour_cost || 0);
                const totalMfgCost = bomCost + labourCost;

                const calculatedPrice = manualPrice ? Number(manualPrice) : (totalMfgCost * (1 + profitMargin / 100));

                return (
                  <div style={{ marginTop: '16px', borderTop: '1px dashed var(--border-color)', paddingTop: '16px' }} className="flex-column gap-15">
                    <span style={{ fontSize: '11px', fontWeight: '700', textTransform: 'uppercase', color: 'var(--color-primary)' }}>
                      💰 Dynamic BOM Costing & Config Margin
                    </span>

                    {/* Predefined BOM breakdown list */}
                    <div style={{ backgroundColor: 'var(--bg-secondary)', padding: '12px', borderRadius: '8px', border: '1px solid var(--border-color)' }} className="flex-column gap-5">
                      <span style={{ fontSize: '11px', color: 'var(--text-muted)', fontWeight: '600' }}>Predefined Product BOM:</span>
                      {bomItems.length === 0 ? (
                        <div style={{ fontSize: '11px', color: 'var(--text-muted)', padding: '4px 0' }}>
                          No raw materials defined in product master BOM.
                        </div>
                      ) : (
                        bomItems.map((bItem: any, idx: number) => {
                          const mat = materials.find(m => m.id === bItem.material_id);
                          return (
                            <div key={idx} className="flex-between" style={{ fontSize: '11px' }}>
                              <span>&bull; {mat?.name || 'Material'}: {bItem.quantity} {mat?.unit}</span>
                              <span>₹{(Number(mat?.unit_cost || 0) * bItem.quantity).toFixed(2)}</span>
                            </div>
                          );
                        })
                      )}
                      <div className="flex-between" style={{ borderTop: '1px solid var(--border-color)', marginTop: '8px', paddingTop: '8px', fontSize: '12px' }}>
                        <span>BOM Material Cost</span>
                        <span>₹{bomCost.toFixed(2)}</span>
                      </div>
                      <div className="flex-between" style={{ fontSize: '12px' }}>
                        <span>Labour / Making Charges</span>
                        <span>₹{labourCost.toFixed(2)}</span>
                      </div>
                      <div className="flex-between" style={{ borderTop: '1px solid var(--border-color)', marginTop: '4px', paddingTop: '4px', fontSize: '13px', fontWeight: '700', color: 'var(--color-primary)' }}>
                        <span>Total Manufacturing Cost</span>
                        <span>₹{totalMfgCost.toFixed(2)}</span>
                      </div>
                    </div>

                    {/* Cost inputs */}
                    <div className="form-row">
                      <div className="form-group" style={{ marginBottom: 0 }}>
                        <label className="form-label">Profit Margin (%)</label>
                        <input 
                          type="number" 
                          min="0"
                          className="form-input" 
                          value={profitMargin} 
                          onChange={(e) => {
                            setProfitMargin(Number(e.target.value));
                            setManualPrice(''); // Clear manual price to prioritize margin
                          }} 
                        />
                      </div>
                      <div className="form-group" style={{ marginBottom: 0 }}>
                        <label className="form-label">Manual Price Override (₹ / unit)</label>
                        <input 
                          type="number" 
                          min="0"
                          step="any"
                          className="form-input" 
                          placeholder={`Implied: ₹${(totalMfgCost * (1 + profitMargin / 100)).toFixed(2)}`}
                          value={manualPrice} 
                          onChange={(e) => setManualPrice(e.target.value)} 
                        />
                      </div>
                    </div>

                    <div style={{ backgroundColor: 'rgba(16, 185, 129, 0.08)', padding: '12px', borderRadius: '8px', border: '1px solid var(--color-success)' }} className="flex-between">
                      <span style={{ fontSize: '12px', fontWeight: '600', color: 'var(--color-success)' }}>
                        Suggested selling price (per unit):
                      </span>
                      <span style={{ fontSize: '16px', fontWeight: '800', color: 'var(--color-success)' }}>
                        ₹{calculatedPrice.toFixed(2)}
                      </span>
                    </div>
                  </div>
                );
              })()}
              
              <button type="button" className="btn btn-secondary btn-sm" onClick={addItemToOrder}>Add Item to Order</button>
            </div>
          </div>

          {formError && (
            <div style={{ color: 'var(--color-danger)', fontSize: '13px', fontWeight: '600', padding: '8px', backgroundColor: 'rgba(239, 68, 68, 0.1)', borderRadius: '6px' }}>
              {formError}
            </div>
          )}

          <button type="submit" className="btn btn-primary" disabled={isSubmitting} style={{ marginTop: '20px' }}>
            {isSubmitting ? 'Submitting & Routing Order...' : 'Submit & Route to Production'}
          </button>
        </form>
      </Modal>

      {/* Customer Modal */}
      <Modal isOpen={modalOpen && modalType === 'customer'} onClose={() => setModalOpen(false)} title="Register Customer Directory">
        <form onSubmit={handleCustomerSubmit} className="flex-column gap-20">
          <div className="form-group">
            <label className="form-label">Customer Company/Name</label>
            <input type="text" className="form-input" required value={custForm.name} onChange={(e) => setCustForm({ ...custForm, name: e.target.value })} />
          </div>
          <div className="form-row">
            <div className="form-group">
              <label className="form-label">Email Address</label>
              <input type="email" className="form-input" value={custForm.email} onChange={(e) => setCustForm({ ...custForm, email: e.target.value })} />
            </div>
            <div className="form-group">
              <label className="form-label">Phone Number</label>
              <input type="text" className="form-input" required value={custForm.phone} onChange={(e) => setCustForm({ ...custForm, phone: e.target.value })} />
            </div>
          </div>
          <div className="form-group">
            <label className="form-label">Address</label>
            <textarea className="form-input" value={custForm.address} onChange={(e) => setCustForm({ ...custForm, address: e.target.value })} />
          </div>
          <div className="form-group">
            <label className="form-label">Design preferences / Plating specs</label>
            <input type="text" className="form-input" value={custForm.design_preferences} onChange={(e) => setCustForm({ ...custForm, design_preferences: e.target.value })} />
          </div>
          <button type="submit" className="btn btn-primary">Save Customer</button>
        </form>
      </Modal>

      {/* Product Template Modal */}
      <Modal 
        isOpen={modalOpen && modalType === 'product'} 
        onClose={() => { setModalOpen(false); setEditingProduct(null); }} 
        title={editingProduct ? "Edit Design Template" : "Create Design Template"}
      >
        <form onSubmit={handleProductSubmit} className="flex-column gap-20">
          <div className="form-row">
            <div className="form-group">
              <label className="form-label">Design Name</label>
              <input type="text" className="form-input" required value={prodForm.name} onChange={(e) => setProdForm({ ...prodForm, name: e.target.value })} />
            </div>
            <div className="form-group">
              <label className="form-label">SKU Code</label>
              <input type="text" className="form-input" required value={prodForm.sku} onChange={(e) => setProdForm({ ...prodForm, sku: e.target.value })} />
            </div>
          </div>
          <div className="form-row">
            <div className="form-group">
              <label className="form-label">Category</label>
              <select className="form-select" required value={prodForm.category_id} onChange={(e) => setProdForm({ ...prodForm, category_id: e.target.value })}>
                <option value="">-- Select Category --</option>
                {categories.map(c => (
                  <option key={c.id} value={c.id}>{c.name}</option>
                ))}
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">Workflow Process Path</label>
              <select className="form-select" required value={prodForm.workflow_id} onChange={(e) => setProdForm({ ...prodForm, workflow_id: e.target.value })}>
                <option value="">-- Assign Manufacturing Workflow --</option>
                {workflows.map(w => (
                  <option key={w.id} value={w.id}>{w.name}</option>
                ))}
              </select>
            </div>
          </div>
          <div className="form-row">
            <div className="form-group">
              <label className="form-label">Description / Instructions</label>
              <textarea className="form-input" style={{ minHeight: '44px' }} value={prodForm.description} onChange={(e) => setProdForm({ ...prodForm, description: e.target.value })} />
            </div>
            <div className="form-group">
              <label className="form-label">Labour Cost / Making Charges (₹ / unit)</label>
              <input type="number" min="0" step="any" className="form-input" placeholder="e.g. 80" value={prodForm.labour_cost || ''} onChange={(e) => setProdForm({ ...prodForm, labour_cost: Number(e.target.value) })} />
            </div>
          </div>

          {/* Bill of Materials (BOM) Setup */}
          <div style={{ borderTop: '1px dashed var(--border-color)', paddingTop: '16px' }} className="flex-column gap-10">
            <h4 style={{ fontSize: '13px', fontWeight: '700', textTransform: 'uppercase', color: 'var(--color-primary)' }}>
              📋 Define Bill of Materials (BOM)
            </h4>
            <p style={{ fontSize: '11px', color: 'var(--text-muted)', marginBottom: '8px' }}>
              Add raw materials and quantities required to manufacture one unit of this product.
            </p>
            
            {/* Added BOM items */}
            {prodBom.map((item, idx) => {
              const mat = materials.find(m => m.id === item.material_id);
              return (
                <div key={idx} className="sequence-item" style={{ padding: '8px 12px' }}>
                  <span style={{ fontSize: '13px', fontWeight: '600' }}>
                    🛠️ {mat?.name || 'Material'} ({mat?.sku})
                  </span>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                    <span style={{ fontWeight: '700', color: 'var(--color-primary)' }}>
                      {item.quantity} {mat?.unit || 'units'}
                    </span>
                    <button
                      type="button"
                      className="btn btn-secondary btn-sm"
                      style={{ padding: '4px 8px' }}
                      onClick={() => setProdBom(prodBom.filter((_, i) => i !== idx))}
                    >
                      Remove
                    </button>
                  </div>
                </div>
              );
            })}

            {/* Selector to add new material to BOM */}
            <div style={{ display: 'flex', gap: '10px', alignItems: 'flex-end', backgroundColor: 'var(--bg-tertiary)', padding: '12px', borderRadius: '8px' }}>
              <div className="form-group" style={{ marginBottom: 0, flexGrow: 1 }}>
                <label className="form-label" style={{ fontSize: '11px' }}>Select Material</label>
                <select 
                  className="form-select" 
                  value={tempMaterialId} 
                  onChange={(e) => setTempMaterialId(e.target.value)}
                >
                  <option value="">-- Choose Material --</option>
                  {materials.map(m => (
                    <option key={m.id} value={m.id}>{m.name} ({m.sku})</option>
                  ))}
                </select>
              </div>
              <div className="form-group" style={{ marginBottom: 0, width: '100px' }}>
                <label className="form-label" style={{ fontSize: '11px' }}>Quantity</label>
                <input 
                  type="number" 
                  step="any"
                  min="0.001"
                  className="form-input" 
                  placeholder="Qty" 
                  value={tempQty || ''}
                  onChange={(e) => setTempQty(Number(e.target.value))}
                />
              </div>
              <button 
                type="button" 
                className="btn btn-secondary" 
                style={{ height: '38px', padding: '0 12px' }}
                onClick={() => {
                  if (!tempMaterialId || tempQty <= 0) return;
                  if (prodBom.some(item => item.material_id === tempMaterialId)) {
                    alert('Material already in BOM. Remove first to change quantity.');
                    return;
                  }
                  setProdBom([...prodBom, { material_id: tempMaterialId, quantity: tempQty }]);
                  setTempMaterialId('');
                  setTempQty(0);
                }}
              >
                Add
              </button>
            </div>
          </div>

          <button type="submit" className="btn btn-primary">Create Product Template</button>
        </form>
      </Modal>

      {/* Invoice Modal */}
      {invoiceOrder && (
        <Modal 
          isOpen={!!invoiceOrder} 
          onClose={() => setInvoiceOrder(null)} 
          title={`Commercial Tax Invoice - ${invoiceOrder.order_number}`}
        >
          <div className="printable-area" style={{ color: 'var(--text-primary)', padding: '10px 0' }}>
            {/* Invoice Header */}
            <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '2px solid var(--border-color)', paddingBottom: '20px', marginBottom: '20px' }}>
              <div>
                <h2 style={{ color: 'var(--color-primary)', fontWeight: '800', margin: 0, fontSize: '24px' }}>JEWELFLOW LTD.</h2>
                <p style={{ fontSize: '12px', color: 'var(--text-secondary)', margin: '5px 0 0 0', lineHeight: '1.4' }}>
                  12 Gold Palace Bazaar, Zaveri Bazar<br />
                  Mumbai, Maharashtra - 400002<br />
                  GSTIN: 27AADCJ9804F1ZP
                </p>
              </div>
              <div style={{ textAlign: 'right' }}>
                <h3 style={{ margin: 0, fontWeight: '700', fontSize: '18px' }}>TAX INVOICE</h3>
                <p style={{ fontSize: '13px', margin: '5px 0 0 0', fontFamily: 'var(--font-mono)' }}>
                  <strong>Invoice No:</strong> INV-{invoiceOrder.order_number.split('-')[2]}<br />
                  <strong>Date:</strong> {invoiceOrder.order_date || new Date().toISOString().split('T')[0]}<br />
                  <strong>Status:</strong> <span style={{ textTransform: 'uppercase', fontWeight: 'bold', color: 'var(--color-success)' }}>Paid</span>
                </p>
              </div>
            </div>

            {/* Billing Details */}
            <div className="responsive-grid-2" style={{ marginBottom: '20px', backgroundColor: 'var(--bg-tertiary)', padding: '15px', borderRadius: '8px', border: '1px solid var(--border-color)' }}>
              <div>
                <h4 style={{ margin: '0 0 8px 0', fontSize: '12px', textTransform: 'uppercase', color: 'var(--text-muted)', letterSpacing: '0.5px' }}>Billed To:</h4>
                <p style={{ margin: 0, fontWeight: '700', fontSize: '14px' }}>{invoiceOrder.customers?.name || 'Walk-in Customer'}</p>
                <p style={{ margin: '4px 0 0 0', fontSize: '13px', color: 'var(--text-secondary)' }}>
                  {invoiceOrder.customers?.email || 'N/A'}<br />
                  {invoiceOrder.customers?.phone || 'N/A'}
                </p>
              </div>
              <div>
                <h4 style={{ margin: '0 0 8px 0', fontSize: '12px', textTransform: 'uppercase', color: 'var(--text-muted)', letterSpacing: '0.5px' }}>Order Details:</h4>
                <p style={{ margin: 0, fontSize: '13px' }}>
                  <strong>Order ID:</strong> {invoiceOrder.order_number}<br />
                  <strong>Due Date:</strong> {invoiceOrder.target_delivery_date || 'Urgent'}<br />
                  <strong>BOM Verification:</strong> Passed
                </p>
              </div>
            </div>

            {/* Line Items Table */}
            <table style={{ width: '100%', borderCollapse: 'collapse', marginBottom: '25px' }}>
              <thead>
                <tr style={{ borderBottom: '2px solid var(--border-color)', textAlign: 'left' }}>
                  <th style={{ padding: '10px 8px', fontSize: '12px', color: 'var(--text-muted)' }}>Description</th>
                  <th style={{ padding: '10px 8px', fontSize: '12px', color: 'var(--text-muted)', textAlign: 'center' }}>Qty</th>
                  <th style={{ padding: '10px 8px', fontSize: '12px', color: 'var(--text-muted)', textAlign: 'right' }}>Rate</th>
                  <th style={{ padding: '10px 8px', fontSize: '12px', color: 'var(--text-muted)', textAlign: 'right' }}>Line Total</th>
                </tr>
              </thead>
              <tbody>
                {invoiceOrder.order_items?.map((item: any) => (
                  <tr key={item.id} style={{ borderBottom: '1px solid var(--border-color)' }}>
                    <td style={{ padding: '12px 8px' }}>
                      <div style={{ fontWeight: '700', fontSize: '14px' }}>{item.products?.name}</div>
                      <div style={{ fontSize: '11px', color: 'var(--text-secondary)', marginTop: '4px' }}>
                        Specs: {Object.entries(item.custom_specifications || {}).map(([k, v]) => `${k}: ${v}`).join(', ')}
                      </div>
                    </td>
                    <td style={{ padding: '12px 8px', textAlign: 'center', fontWeight: '600' }}>{item.quantity}</td>
                    <td style={{ padding: '12px 8px', textAlign: 'right', fontWeight: '600' }}>₹{Number(item.unit_price).toFixed(2)}</td>
                    <td style={{ padding: '12px 8px', textAlign: 'right', fontWeight: '700', color: 'var(--text-primary)' }}>
                      ₹{Number(item.unit_price * item.quantity).toFixed(2)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

            {/* Summary calculations */}
            <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '20px' }}>
              <div style={{ width: '280px', display: 'flex', flexDirection: 'column', gap: '10px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '13px' }}>
                  <span style={{ color: 'var(--text-secondary)' }}>Items Subtotal:</span>
                  <span style={{ fontWeight: '600' }}>₹{Number(invoiceOrder.total_amount).toFixed(2)}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '13px' }}>
                  <span style={{ color: 'var(--text-secondary)' }}>Making / Labor Charges:</span>
                  <span style={{ color: 'var(--color-success)', fontWeight: '600' }}>Included</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '13px' }}>
                  <span style={{ color: 'var(--text-secondary)' }}>GST (Standard @ 3%):</span>
                  <span style={{ fontWeight: '600' }}>₹{(Number(invoiceOrder.total_amount) * 0.03).toFixed(2)}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', borderTop: '2px solid var(--border-color)', paddingTop: '10px', fontSize: '16px', fontWeight: '800' }}>
                  <span>Grand Total:</span>
                  <span style={{ color: 'var(--color-primary)' }}>
                    ₹{(Number(invoiceOrder.total_amount) * 1.03).toFixed(2)}
                  </span>
                </div>
              </div>
            </div>

            {/* Footer declaration */}
            <div style={{ marginTop: '40px', borderTop: '1px dashed var(--border-color)', paddingTop: '20px', fontSize: '11px', color: 'var(--text-muted)', textAlign: 'center', lineHeight: '1.4' }}>
              <p>Certified that the particulars given above are true and correct, and the gold jewelry conforms to BIS Hallmarking standards.</p>
              <p style={{ marginTop: '8px', fontWeight: 'bold' }}>Thank you for your business!</p>
            </div>
          </div>

          <div className="flex-end gap-10" style={{ marginTop: '30px', borderTop: '1px solid var(--border-color)', paddingTop: '20px' }}>
            <button className="btn btn-secondary" onClick={() => setInvoiceOrder(null)}>Cancel</button>
            <button className="btn btn-primary" onClick={() => window.print()}>
              🖨️ Print Invoice
            </button>
          </div>
        </Modal>
      )}

      {/* Order Details Modal */}
      {selectedOrderDetails && (() => {
        // Query the live order from state so UI updates dynamically
        const liveOrder = orders.find((o: any) => o.id === selectedOrderDetails.id) || selectedOrderDetails;

        return (
          <Modal
            isOpen={!!selectedOrderDetails}
            onClose={() => {
              setSelectedOrderDetails(null);
              setIsEditOrderMode(false);
            }}
            title={isEditOrderMode ? `Edit Order - ${liveOrder.order_number}` : `Order Details - ${liveOrder.order_number}`}
            style={{ maxWidth: '900px', width: '95%' }}
          >
            <div className="flex-column gap-20">
              {/* Status bar */}
              <div 
                style={{ 
                  padding: '12px 16px', 
                  backgroundColor: 'var(--bg-tertiary)', 
                  borderRadius: '8px', 
                  display: 'flex', 
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  border: '1px solid var(--border-color)'
                }}
              >
                <div style={{ display: 'flex', gap: '15px', alignItems: 'center' }}>
                  <span style={{ fontSize: '13px', color: 'var(--text-muted)' }}>Status:</span>
                  <span 
                    className="badge" 
                    style={{ 
                      backgroundColor: `${liveOrder.statuses?.color_code}20`, 
                      color: liveOrder.statuses?.color_code,
                      fontSize: '12px',
                      padding: '4px 10px'
                    }}
                  >
                    {liveOrder.statuses?.name || 'In Production'}
                  </span>
                </div>
                <span style={{ fontWeight: '700', fontSize: '16px', color: 'var(--color-success)' }}>
                  Total: ₹{isEditOrderMode 
                    ? Number(orderItems.reduce((sum: number, item: any) => sum + (item.unit_price * item.quantity), 0)).toFixed(2)
                    : Number(liveOrder.total_amount || 0).toFixed(2)
                  }
                </span>
              </div>

              {liveOrder.notes?.includes('[SHORTAGE]') && (
                <div style={{
                  padding: '12px 16px',
                  backgroundColor: 'rgba(245, 158, 11, 0.1)',
                  borderLeft: '4px solid #f59e0b',
                  borderRadius: '6px',
                  color: '#f59e0b',
                  fontWeight: '600',
                  fontSize: '13px'
                }}>
                  ⚠️ <strong>Stock Shortage Hold:</strong> {liveOrder.notes.match(/\[SHORTAGE\] (.*?)(?=\.|$)/)?.[1] || 'Some required materials are out of stock.'}
                </div>
              )}

              {/* Side-by-side grid split: Left column (details or edit form), Right column (manufacturing timeline stepper) */}
              <div className="responsive-grid-split" style={{ alignItems: 'start' }}>
                
                {/* Left Column: Form or Read-only details */}
                <div>
                  {isEditOrderMode ? (
                    <form onSubmit={handleEditOrderSubmit} className="flex-column gap-20">
                      <div className="form-group">
                        <label className="form-label">Customer Profile</label>
                        <select
                          className="form-input"
                          value={selectedCustomerId}
                          onChange={(e) => setSelectedCustomerId(e.target.value)}
                          required
                        >
                          <option value="">-- Select Customer --</option>
                          {customers.map((c: any) => (
                            <option key={c.id} value={c.id}>
                              {c.name} ({c.email || 'No email'})
                            </option>
                          ))}
                        </select>
                      </div>

                      <div className="form-group">
                        <label className="form-label">Target Delivery Date</label>
                        <input
                          type="date"
                          className="form-input"
                          value={targetDeliveryDate}
                          onChange={(e) => setTargetDeliveryDate(e.target.value)}
                        />
                      </div>

                      <div className="form-group">
                        <label className="form-label">Order Notes / Production Directives</label>
                        <textarea
                          className="form-input"
                          rows={3}
                          placeholder="Enter special gold specifications, design instructions..."
                          value={notes}
                          onChange={(e) => setNotes(e.target.value)}
                        />
                      </div>

                      {/* Item Builder */}
                      <div style={{ borderTop: '1px solid var(--border-color)', paddingTop: '15px' }}>
                        <h4 style={{ marginBottom: '12px', color: 'var(--color-primary)', fontSize: '14px' }}>🛒 Edit Items & Specs</h4>
                        
                        <div className="flex-column gap-10 mb-15">
                          {orderItems.map((item: any, idx: number) => (
                            <div 
                              key={idx} 
                              style={{ 
                                padding: '10px 12px', 
                                backgroundColor: 'var(--bg-tertiary)', 
                                borderRadius: '6px', 
                                border: '1px solid var(--border-color)',
                                display: 'flex',
                                justifyContent: 'space-between',
                                alignItems: 'center',
                                gap: '8px'
                              }}
                            >
                              <div className="flex-column" style={{ gap: '2px', fontSize: '13px' }}>
                                <span style={{ fontWeight: '700' }}>{item.productName}</span>
                                <span style={{ fontSize: '11px', color: 'var(--text-muted)' }}>
                                  Specs: {Object.entries(item.custom_specifications || {}).map(([k, v]) => `${k}: ${v}`).join(', ')}
                                </span>
                                <span style={{ fontSize: '11px', fontWeight: '600' }}>
                                  Qty: {item.quantity} | Rate: ₹{Number(item.unit_price).toFixed(2)}
                                </span>
                              </div>
                              <button 
                                type="button" 
                                className="btn btn-danger btn-sm"
                                style={{ padding: '4px 8px', fontSize: '10px' }}
                                onClick={() => removeOrderItem(idx)}
                              >
                                Remove
                              </button>
                            </div>
                          ))}
                        </div>

                        {/* Add Item Row Inside Modal */}
                        <div 
                          style={{ 
                            padding: '12px', 
                            backgroundColor: 'rgba(255, 255, 255, 0.02)', 
                            borderRadius: '6px', 
                            border: '1px dashed var(--border-color)' 
                          }} 
                          className="flex-column gap-10"
                        >
                          <div className="responsive-grid-split" style={{ gap: '10px' }}>
                            <div className="form-group" style={{ marginBottom: 0 }}>
                              <select
                                className="form-input"
                                style={{ padding: '8px 12px', fontSize: '13px' }}
                                value={selectedProductId}
                                onChange={(e) => handleProductChange(e.target.value)}
                              >
                                <option value="">-- Add Product Design --</option>
                                {products.map((p: any) => (
                                  <option key={p.id} value={p.id}>
                                    {p.name} ({p.sku})
                                  </option>
                                ))}
                              </select>
                            </div>
                            <div className="form-group" style={{ marginBottom: 0 }}>
                              <input
                                type="number"
                                className="form-input"
                                style={{ padding: '8px 12px', fontSize: '13px' }}
                                min={1}
                                placeholder="Qty"
                                value={quantity}
                                onChange={(e) => setQuantity(Math.max(1, parseInt(e.target.value) || 1))}
                              />
                            </div>
                          </div>

                          {activeProductCategory && activeProductCategory.dynamic_fields_schema && (
                            <div className="responsive-grid-2" style={{ padding: '10px', backgroundColor: 'var(--bg-secondary)', borderRadius: '6px' }}>
                              {activeProductCategory.dynamic_fields_schema.map((f: any) => (
                                <div key={f.name} className="form-group" style={{ marginBottom: 0 }}>
                                  <label className="form-label" style={{ fontSize: '10px' }}>{f.name}</label>
                                  {f.type === 'select' ? (
                                    <select
                                      className="form-input"
                                      style={{ padding: '6px 10px', fontSize: '12px' }}
                                      value={customSpecs[f.name] || ''}
                                      onChange={(e) => setCustomSpecs({ ...customSpecs, [f.name]: e.target.value })}
                                    >
                                      {f.options.map((opt: string) => (
                                        <option key={opt} value={opt}>{opt}</option>
                                      ))}
                                    </select>
                                  ) : (
                                    <input
                                      type={f.type === 'number' ? 'number' : 'text'}
                                      className="form-input"
                                      style={{ padding: '6px 10px', fontSize: '12px' }}
                                      placeholder={f.placeholder || ''}
                                      value={customSpecs[f.name] || ''}
                                      onChange={(e) => setCustomSpecs({ ...customSpecs, [f.name]: e.target.value })}
                                    />
                                  )}
                                </div>
                              ))}
                            </div>
                          )}

                          <div className="responsive-grid-2" style={{ gap: '10px' }}>
                            <div className="form-group" style={{ marginBottom: 0 }}>
                              <label className="form-label" style={{ fontSize: '10px' }}>Margin %</label>
                              <input
                                type="number"
                                className="form-input"
                                style={{ padding: '6px 10px', fontSize: '12px' }}
                                value={profitMargin}
                                onChange={(e) => setProfitMargin(parseFloat(e.target.value) || 0)}
                              />
                            </div>
                            <div className="form-group" style={{ marginBottom: 0 }}>
                              <label className="form-label" style={{ fontSize: '10px' }}>Price Override (₹)</label>
                              <input
                                type="number"
                                className="form-input"
                                style={{ padding: '6px 10px', fontSize: '12px' }}
                                placeholder="Auto"
                                value={manualPrice}
                                onChange={(e) => setManualPrice(e.target.value)}
                              />
                            </div>
                          </div>

                          <button 
                            type="button" 
                            className="btn btn-secondary btn-sm" 
                            style={{ width: '100%', padding: '6px', fontSize: '12px' }}
                            onClick={addItemToOrder}
                            disabled={!selectedProductId}
                          >
                            ➕ Insert Item
                          </button>
                        </div>
                      </div>

                      <div className="flex-end gap-10" style={{ marginTop: '20px', borderTop: '1px solid var(--border-color)', paddingTop: '15px' }}>
                        <button 
                          type="button" 
                          className="btn btn-secondary" 
                          onClick={() => setIsEditOrderMode(false)}
                        >
                          Cancel
                        </button>
                        <button 
                          type="submit" 
                          className="btn btn-primary"
                          disabled={isSubmitting}
                        >
                          {isSubmitting ? 'Saving...' : '💾 Save Changes'}
                        </button>
                      </div>
                    </form>
                  ) : (
                    <div className="flex-column gap-20">
                      <div style={{ padding: '16px', backgroundColor: 'var(--bg-tertiary)', borderRadius: '8px', border: '1px solid var(--border-color)' }}>
                        <h4 style={{ color: 'var(--color-primary)', marginBottom: '12px', fontSize: '14px', fontWeight: '700' }}>Customer Profile</h4>
                        <p style={{ margin: 0, fontWeight: '700', fontSize: '15px' }}>{liveOrder.customers?.name || 'Walk-in Customer'}</p>
                        <p style={{ margin: '4px 0 0 0', fontSize: '13px', color: 'var(--text-secondary)' }}>Email: {liveOrder.customers?.email || 'N/A'}</p>
                        <p style={{ margin: '4px 0 0 0', fontSize: '13px', color: 'var(--text-secondary)' }}>Mobile: {liveOrder.customers?.phone || 'N/A'}</p>
                      </div>

                      <div style={{ padding: '16px', backgroundColor: 'var(--bg-tertiary)', borderRadius: '8px', border: '1px solid var(--border-color)' }}>
                        <h4 style={{ color: 'var(--color-primary)', marginBottom: '12px', fontSize: '14px', fontWeight: '700' }}>Delivery Target</h4>
                        <p style={{ margin: 0, fontSize: '13px' }}><strong>Date Placed:</strong> {liveOrder.order_date}</p>
                        <p style={{ margin: '4px 0 0 0', fontSize: '13px' }}><strong>Target Date:</strong> {liveOrder.target_delivery_date || 'Urgent'}</p>
                      </div>

                      {liveOrder.notes && (
                        <div style={{ padding: '16px', backgroundColor: 'var(--bg-tertiary)', borderRadius: '8px', border: '1px solid var(--border-color)' }}>
                          <h4 style={{ color: 'var(--color-primary)', marginBottom: '8px', fontSize: '14px', fontWeight: '700' }}>Production Directives</h4>
                          <p style={{ margin: 0, fontSize: '13px', whiteSpace: 'pre-wrap', lineHeight: '1.4' }}>{liveOrder.notes}</p>
                        </div>
                      )}

                      <div style={{ padding: '16px', backgroundColor: 'var(--bg-tertiary)', borderRadius: '8px', border: '1px solid var(--border-color)' }}>
                        <h4 style={{ color: 'var(--color-primary)', marginBottom: '12px', fontSize: '14px', fontWeight: '700' }}>🛒 Items Ordered</h4>
                        <div className="flex-column gap-10">
                          {liveOrder.order_items?.map((item: any) => (
                            <div key={item.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid var(--border-color)', paddingBottom: '10px' }}>
                              <div>
                                <strong style={{ fontSize: '13px' }}>{item.products?.name} (x{item.quantity})</strong>
                                <div style={{ fontSize: '11px', color: 'var(--text-secondary)', marginTop: '2px' }}>
                                  {Object.entries(item.custom_specifications || {}).map(([k, v]) => `${k}:${v}`).join(', ')}
                                </div>
                              </div>
                              <span style={{ fontWeight: '700', fontSize: '13px' }}>₹{Number(item.unit_price * item.quantity).toFixed(2)}</span>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                  )}
                </div>

                {/* Right Column: Live Manufacturing Steppers Timeline - ALWAYS VISIBLE */}
                <div style={{ padding: '16px', backgroundColor: 'var(--bg-tertiary)', borderRadius: '8px', border: '1px solid var(--border-color)' }} className="flex-column gap-15">
                  <h4 style={{ color: 'var(--color-primary)', fontSize: '14px', fontWeight: '700' }}>🏭 Manufacturing Steppers</h4>
                  
                  <div className="flex-column gap-25">
                    {liveOrder.order_items?.map((item: any) => {
                      const prod = products.find((p: any) => p.id === item.product_id);
                      const wf = workflows.find((w: any) => w.id === prod?.workflow_id);
                      const stepsList = wf?.workflow_steps || [];
                      const sortedSteps = [...stepsList].sort((a, b) => a.step_number - b.step_number);

                      return (
                        <div 
                          key={item.id} 
                          style={{ 
                            padding: '12px', 
                            backgroundColor: 'var(--bg-secondary)', 
                            borderRadius: '6px', 
                            border: '1px solid var(--border-color)' 
                          }} 
                          className="flex-column gap-12"
                        >
                          <div className="flex-between">
                            <span style={{ fontWeight: '700', fontSize: '13px' }}>
                              📦 {prod?.name || 'Product'} (x{item.quantity})
                            </span>
                            <button 
                              className="btn btn-secondary btn-sm" 
                              style={{ padding: '2px 8px', fontSize: '10px', height: '24px' }}
                              onClick={() => setTagItem({ order: liveOrder, item, product: prod })}
                            >
                              🏷️ Barcode Tag
                            </button>
                          </div>

                          {/* Timeline Stepper Nodes */}
                          <div className="order-stepper-flow">
                            {sortedSteps.map((step: any) => {
                              const stepJobs = jobs.filter((j: any) => j.order_item_id === item.id && j.workflow_step_id === step.id);
                              const job = stepJobs[stepJobs.length - 1];
                              const dept = departments.find((d: any) => d.id === step.department_id);
                              
                              let stepStatus: 'completed' | 'in_progress' | 'rework' | 'pending' | 'upcoming' = 'upcoming';
                              if (job) {
                                if (job.status === 'completed') stepStatus = 'completed';
                                else if (job.status === 'in_progress') stepStatus = 'in_progress';
                                else if (job.status === 'rework') stepStatus = 'rework';
                                else if (job.status === 'pending') stepStatus = 'pending';
                              }

                              const operator = job?.assigned_employee_id ? (employees.find((e: any) => e.id === job.assigned_employee_id)?.name || 'Operator') : '';
                              const canAssign = isAdmin && (stepStatus === 'pending' || stepStatus === 'in_progress' || stepStatus === 'rework');

                              return (
                                <div 
                                  key={step.id} 
                                  className={`stepper-node-wrapper ${stepStatus}`}
                                  onClick={() => {
                                    if (canAssign) {
                                      handleOpenAssignModal(job, step, item);
                                    }
                                  }}
                                  style={{ cursor: canAssign ? 'pointer' : 'default', border: canAssign ? '1px dashed rgba(245, 158, 11, 0.3)' : undefined }}
                                >
                                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px', width: '100%' }}>
                                    <span style={{ fontSize: '13px' }}>
                                      {stepStatus === 'completed' && '✅'}
                                      {stepStatus === 'in_progress' && '⏳'}
                                      {stepStatus === 'rework' && '⚠️'}
                                      {stepStatus === 'pending' && '⏱️'}
                                      {stepStatus === 'upcoming' && `#${step.step_number}`}
                                    </span>
                                    <div className="flex-column" style={{ minWidth: 0, flexGrow: 1 }}>
                                      <span className="stepper-step-title" style={{ whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                                        {dept?.name || 'Stage'}
                                      </span>
                                      <span className="stepper-step-desc" style={{ whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                                        {stepStatus === 'completed' && `${operator}`}
                                        {stepStatus === 'in_progress' && `Active: ${operator || 'Unassigned'}`}
                                        {stepStatus === 'rework' && `Rework: ${operator || 'Unassigned'}`}
                                        {stepStatus === 'pending' && `Queue: ${operator || 'Unassigned'}`}
                                        {stepStatus === 'upcoming' && 'Scheduled'}
                                      </span>
                                    </div>
                                  </div>
                                </div>
                              );
                            })}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

              </div>

              {/* Bottom Actions Row (For View Mode) */}
              {!isEditOrderMode && (
                <div 
                  className="flex-end gap-10" 
                  style={{ 
                    marginTop: '10px', 
                    borderTop: '1px solid var(--border-color)', 
                    paddingTop: '20px' 
                  }}
                >
                  <button 
                    className="btn btn-secondary" 
                    onClick={() => {
                      setInvoiceOrder(liveOrder);
                    }}
                  >
                    📄 Invoice Bill
                  </button>
                  {isAdmin && (
                    <button 
                      className="btn btn-secondary" 
                      onClick={() => {
                        // Load values into order edit form state
                        setSelectedCustomerId(liveOrder.customer_id);
                        setTargetDeliveryDate(liveOrder.target_delivery_date || '');
                        setNotes(liveOrder.notes || '');
                        setOrderItems(liveOrder.order_items.map((i: any) => ({
                          product_id: i.product_id,
                          productName: i.products?.name || 'Product',
                          sku: i.products?.sku || '',
                          quantity: i.quantity,
                          custom_specifications: i.custom_specifications || {},
                          unit_price: i.unit_price || 0,
                          status_id: i.status_id
                        })));
                        setIsEditOrderMode(true);
                      }}
                    >
                      ✏️ Edit Order
                    </button>
                  )}
                  <button 
                    className="btn btn-primary" 
                    onClick={() => {
                      setSelectedOrderDetails(null);
                      setIsEditOrderMode(false);
                    }}
                  >
                    Close
                  </button>
                </div>
              )}
            </div>
          </Modal>
        );
      })()}

      {/* Barcode Tag Modal */}
      {tagItem && (
        <Modal 
          isOpen={!!tagItem} 
          onClose={() => setTagItem(null)} 
          title="Print Jewellery Barcode Tag"
        >
          <div style={{ display: 'flex', justifyContent: 'center', padding: '20px 0' }}>
            {/* Jewel Tag Visual Card */}
            <div style={{
              width: '420px',
              backgroundColor: '#fff',
              color: '#000',
              borderRadius: '6px',
              border: '2px dashed #000',
              padding: '15px',
              boxShadow: '0 4px 15px rgba(0,0,0,0.15)',
              fontFamily: 'var(--font-sans)',
              display: 'grid',
              gridTemplateColumns: '1fr 1px 1.2fr',
              gap: '15px',
              position: 'relative'
            }} className="jewel-tag-card">
              
              {/* Left Wing: Brand & Barcode */}
              <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between', height: '140px' }}>
                <div>
                  <div style={{ fontSize: '13px', fontWeight: '800', letterSpacing: '0.5px' }}>JEWELFLOW</div>
                  <div style={{ fontSize: '9px', color: '#666', marginTop: '2px' }}>EST. MUMBAI</div>
                </div>

                {/* Simulated CSS Barcode */}
                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                  <div style={{
                    display: 'flex',
                    alignItems: 'flex-end',
                    height: '40px',
                    gap: '2px',
                    width: '120px',
                    overflow: 'hidden',
                    marginBottom: '4px'
                  }}>
                    {/* CSS Barcode stripes of varying width */}
                    <div style={{ width: '3px', height: '100%', backgroundColor: '#000' }} />
                    <div style={{ width: '1px', height: '100%', backgroundColor: '#000' }} />
                    <div style={{ width: '4px', height: '100%', backgroundColor: '#000' }} />
                    <div style={{ width: '2px', height: '100%', backgroundColor: '#000' }} />
                    <div style={{ width: '1px', height: '100%', backgroundColor: '#000' }} />
                    <div style={{ width: '5px', height: '100%', backgroundColor: '#000' }} />
                    <div style={{ width: '2px', height: '100%', backgroundColor: '#000' }} />
                    <div style={{ width: '1px', height: '100%', backgroundColor: '#000' }} />
                    <div style={{ width: '3px', height: '100%', backgroundColor: '#000' }} />
                    <div style={{ width: '1px', height: '100%', backgroundColor: '#000' }} />
                    <div style={{ width: '4px', height: '100%', backgroundColor: '#000' }} />
                    <div style={{ width: '2px', height: '100%', backgroundColor: '#000' }} />
                    <div style={{ width: '1px', height: '100%', backgroundColor: '#000' }} />
                  </div>
                  <span style={{ fontSize: '8px', fontFamily: 'var(--font-mono)', fontWeight: 'bold', letterSpacing: '1px' }}>
                    *{tagItem.product?.sku}*
                  </span>
                </div>

                <div style={{ fontSize: '9px', fontWeight: 'bold' }}>
                  ORD: {tagItem.order.order_number.split('-')[2]}
                </div>
              </div>

              {/* Dotted Center Folding Line */}
              <div style={{ borderLeft: '1px dotted #ccc', height: '100%' }} />

              {/* Right Wing: Weights & Purity details */}
              <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between', height: '140px', paddingLeft: '5px' }}>
                <div>
                  <h4 style={{ margin: 0, fontSize: '12px', fontWeight: '800', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                    {tagItem.product?.name}
                  </h4>
                  <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 1fr', gap: '4px', marginTop: '6px', fontSize: '9px', lineHeight: '1.4' }}>
                    <span><strong>Gross Wt:</strong></span> <span>{(8.50).toFixed(3)} g</span>
                    <span><strong>Net Wt:</strong></span> <span>{(8.10).toFixed(3)} g</span>
                    <span><strong>Stones:</strong></span> <span>CZ AAA Grade</span>
                    <span><strong>Purity:</strong></span> <span>22K Gold / 916</span>
                    <span><strong>HUID:</strong></span> <span style={{ fontWeight: 'bold', textTransform: 'uppercase', fontFamily: 'var(--font-mono)' }}>HU{(1000 + Math.floor(Math.random() * 8999))}</span>
                  </div>
                </div>

                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end' }}>
                  <div style={{
                    padding: '2px 4px',
                    border: '1px solid #000',
                    fontSize: '8px',
                    fontWeight: 'bold',
                    borderRadius: '2px'
                  }}>
                    BIS HALLMARK
                  </div>
                  <div style={{ fontSize: '13px', fontWeight: '800', color: '#000' }}>
                    ₹{Number(tagItem.item.unit_price).toLocaleString('en-IN')}
                  </div>
                </div>
              </div>

            </div>
          </div>

          <p style={{ fontSize: '11px', color: 'var(--text-muted)', textAlign: 'center', marginTop: '10px' }}>
            Tip: Jewel tags are optimized for layout printing on standard jewelry barcode label sheet printers.
          </p>

          <div className="flex-end gap-10" style={{ marginTop: '20px', borderTop: '1px solid var(--border-color)', paddingTop: '20px' }}>
            <button className="btn btn-secondary" onClick={() => setTagItem(null)}>Cancel</button>
            <button className="btn btn-primary" onClick={() => window.print()}>
              🖨️ Print Label Tag
            </button>
          </div>
        </Modal>
      )}

      {/* Assign Operator Modal */}
      {assignModalOpen && activeAssignStep && (
        <Modal
          isOpen={assignModalOpen}
          onClose={() => setAssignModalOpen(false)}
          title={`Assign Operator - ${departments.find(d => d.id === activeAssignStep.department_id)?.name || 'Stage'}`}
        >
          <div className="flex-column gap-15">
            <div>
              <span style={{ fontSize: '12px', color: 'var(--text-muted)' }}>Workflow Step:</span>
              <div style={{ fontWeight: '700', fontSize: '15px' }}>{activeAssignStep.name || 'Manufacturing Job'}</div>
            </div>

            {activeAssignItem && (
              <div style={{ fontSize: '13px', backgroundColor: 'var(--bg-tertiary)', padding: '10px', borderRadius: '6px', border: '1px solid var(--border-color)' }}>
                <strong>Product:</strong> {products.find(p => p.id === activeAssignItem.product_id)?.name} <br/>
                <strong>Custom Specs:</strong> {Object.entries(activeAssignItem.custom_specifications || {}).map(([k,v]) => `${k}: ${v}`).join(', ')}
              </div>
            )}

            <div className="form-group">
              <div className="flex-between">
                <label className="form-label">Select Bench Operator</label>
                <button 
                  type="button" 
                  className="btn btn-secondary btn-sm" 
                  style={{ padding: '2px 8px', fontSize: '11px', height: '24px' }}
                  onClick={handleAutoAssign}
                >
                  ⚡ Auto-Assign (AI Match)
                </button>
              </div>
              <select 
                className="form-select" 
                value={selectedAssignEmpId} 
                onChange={e => setSelectedAssignEmpId(e.target.value)}
                style={{ marginTop: '6px' }}
              >
                <option value="">-- Unassigned (Station Claim Queue) --</option>
                {employees.filter(e => e.department_id === activeAssignStep.department_id && e.status === 'active').map(emp => {
                  const deptObj = departments.find(d => d.id === activeAssignStep.department_id);
                  const hasSkill = emp.skills?.some((s: string) => 
                    s.toLowerCase().includes(deptObj?.name?.toLowerCase() || '') ||
                    deptObj?.name?.toLowerCase().includes(s.toLowerCase() || '')
                  );
                  const activeJobCount = jobs.filter(j => (j.status === 'pending' || j.status === 'in_progress' || j.status === 'rework') && j.assigned_employee_id === emp.id).length;

                  return (
                    <option key={emp.id} value={emp.id}>
                      {emp.name} ({emp.employee_id_code}) {hasSkill ? '⭐' : ''} {emp.is_checked_in ? '🟢' : '⚪'} | Load: {activeJobCount} active jobs
                    </option>
                  );
                })}
              </select>
              <span style={{ fontSize: '11px', color: 'var(--text-muted)', display: 'block', marginTop: '6px' }}>
                🟢 = Checked-In Today | ⭐ = Matches Department Skills.
              </span>
            </div>

            <div className="flex-end gap-10" style={{ borderTop: '1px solid var(--border-color)', paddingTop: '15px', marginTop: '10px' }}>
              <button className="btn btn-secondary" onClick={() => setAssignModalOpen(false)}>Cancel</button>
              <button className="btn btn-primary" onClick={handleSaveAssignment}>Save Assignment</button>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
};
export default OrderView;
