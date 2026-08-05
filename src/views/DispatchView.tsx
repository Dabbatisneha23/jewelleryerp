import React, { useState } from 'react';
import { useAppStore } from '../store';
import { Truck, Gift } from 'lucide-react';
import Modal from '../components/Modal';

export const DispatchView: React.FC = () => {
  const { dispatchList, saveDispatch } = useAppStore();

  const [modalOpen, setModalOpen] = useState(false);
  const [selectedDispatch, setSelectedDispatch] = useState<any>(null);
  
  // Forms State
  const [packForm, setPackForm] = useState({ packaging_details: '', packing_status: 'packed' });
  const [shipForm, setShipForm] = useState({ courier_name: '', tracking_number: '', delivery_status: 'in_transit' });

  const handlePackSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedDispatch) return;

    await saveDispatch({
      ...selectedDispatch,
      packing_status: 'packed',
      packaging_details: packForm.packaging_details
    });

    setModalOpen(false);
    setSelectedDispatch(null);
  };

  const handleShipSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedDispatch) return;



    await saveDispatch({
      ...selectedDispatch,
      packing_status: 'packed',
      delivery_status: 'delivered',
      courier_name: shipForm.courier_name,
      tracking_number: shipForm.tracking_number,
      dispatch_date: new Date().toISOString().split('T')[0]
    });

    // Also update order status
    // The store automatically updates client caches. We will load the updated lists.
    setModalOpen(false);
    setSelectedDispatch(null);
  };

  const pendingPacking = dispatchList.filter(d => d.packing_status !== 'packed');
  const readyForShipping = dispatchList.filter(d => d.packing_status === 'packed' && d.delivery_status !== 'delivered');
  const completedDispatches = dispatchList.filter(d => d.delivery_status === 'delivered');

  return (
    <div className="flex-column gap-20">
      <div>
        <h2 style={{ fontFamily: 'var(--font-heading)' }}>Packing & Dispatch</h2>
        <p className="page-subtitle">Manage box packing, input courier tracking numbers, and complete delivery lifecycle</p>
      </div>

      <div className="grid-2">
        {/* Packing Board */}
        <div className="glass-panel">
          <div className="panel-title">
            <h3>Packing Station (Pending Packaging)</h3>
            <span className="badge badge-warning">{pendingPacking.length} Items</span>
          </div>

          <div className="flex-column gap-10" style={{ marginTop: '16px' }}>
            {pendingPacking.length === 0 ? (
              <div style={{ color: 'var(--text-muted)', fontSize: '13px', padding: '20px', textAlign: 'center' }}>
                All completed orders are packed.
              </div>
            ) : (
              pendingPacking.map(disp => (
                <div key={disp.id} style={{ backgroundColor: 'var(--bg-tertiary)', padding: '16px', borderRadius: '8px' }} className="flex-column gap-10">
                  <div className="flex-between">
                    <span style={{ fontWeight: '700', fontSize: '13px' }}>{disp.orders?.order_number}</span>
                    <span className="badge badge-warning">Awaiting Box</span>
                  </div>
                  <div style={{ fontSize: '13px' }}>
                    Customer: <strong>{disp.orders?.customers?.name}</strong>
                    <div style={{ fontSize: '11px', color: 'var(--text-secondary)', marginTop: '4px' }}>
                      Instructions: {disp.orders?.notes || 'No special requirements'}
                    </div>
                  </div>
                  <button className="btn btn-primary btn-sm" onClick={() => {
                    setSelectedDispatch(disp);
                    setPackForm({ packaging_details: '', packing_status: 'packed' });
                    setModalOpen(true);
                  }}>
                    <Gift size={12} /> Log Package Packing
                  </button>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Courier Handover */}
        <div className="glass-panel">
          <div className="panel-title">
            <h3>Courier Dispatch Handover</h3>
            <span className="badge badge-info">{readyForShipping.length} Packed</span>
          </div>

          <div className="flex-column gap-10" style={{ marginTop: '16px' }}>
            {readyForShipping.length === 0 ? (
              <div style={{ color: 'var(--text-muted)', fontSize: '13px', padding: '20px', textAlign: 'center' }}>
                No packed boxes awaiting courier pickup.
              </div>
            ) : (
              readyForShipping.map(disp => (
                <div key={disp.id} style={{ backgroundColor: 'var(--bg-tertiary)', padding: '16px', borderRadius: '8px' }} className="flex-column gap-10">
                  <div className="flex-between">
                    <span style={{ fontWeight: '700', fontSize: '13px' }}>{disp.orders?.order_number}</span>
                    <span className="badge badge-success">Ready</span>
                  </div>
                  <div style={{ fontSize: '13px' }}>
                    Customer: <strong>{disp.orders?.customers?.name}</strong>
                    <div style={{ fontSize: '11px', color: 'var(--text-secondary)', marginTop: '4px' }}>
                      Box Specifications: {disp.packaging_details}
                    </div>
                  </div>
                  <button className="btn btn-success btn-sm" style={{ color: '#fff' }} onClick={() => {
                    setSelectedDispatch(disp);
                    setShipForm({ courier_name: '', tracking_number: '', delivery_status: 'in_transit' });
                    setModalOpen(true);
                  }}>
                    <Truck size={12} /> Dispatched Courier Handover
                  </button>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      {/* Shipment Ledger Logs */}
      <div className="glass-panel">
        <div className="panel-title">
          <h3>Completed Shipment Logs</h3>
          <span className="badge badge-success">{completedDispatches.length} Shipped</span>
        </div>

        <div className="table-container">
          {completedDispatches.length === 0 ? (
            <div className="flex-center" style={{ padding: '40px', color: 'var(--text-muted)' }}>
              No completed shipments logged.
            </div>
          ) : (
            <table className="custom-table">
              <thead>
                <tr>
                  <th>Order #</th>
                  <th>Customer Name</th>
                  <th>Courier Service</th>
                  <th>Tracking Number</th>
                  <th>Date Shipped</th>
                  <th>Fulfillment Status</th>
                </tr>
              </thead>
              <tbody>
                {completedDispatches.map(disp => (
                  <tr key={disp.id}>
                    <td style={{ fontFamily: 'var(--font-mono)', fontWeight: '700' }}>{disp.orders?.order_number}</td>
                    <td style={{ fontWeight: '600' }}>{disp.orders?.customers?.name}</td>
                    <td>{disp.courier_name}</td>
                    <td style={{ fontFamily: 'var(--font-mono)' }}>{disp.tracking_number}</td>
                    <td>{disp.dispatch_date}</td>
                    <td>
                      <span className="badge badge-success">Delivered</span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>

      {/* MODALS */}
      {selectedDispatch && !selectedDispatch.packaging_details && (
        <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title="Register Package Boxing">
          <form onSubmit={handlePackSubmit} className="flex-column gap-20">
            <div className="form-group">
              <label className="form-label">Box Packaging Details (Dimensions / Box Code / Weight)</label>
              <textarea
                className="form-textarea"
                required
                placeholder="e.g. Small velvet pouch box, carton code BX-02, total weight 120 grams..."
                value={packForm.packaging_details}
                onChange={(e) => setPackForm({ ...packForm, packaging_details: e.target.value })}
              />
            </div>
            <button type="submit" className="btn btn-primary">Lock Box & Ready for Pickup</button>
          </form>
        </Modal>
      )}

      {selectedDispatch && selectedDispatch.packaging_details && (
        <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title="Courier Handover Tracking details">
          <form onSubmit={handleShipSubmit} className="flex-column gap-20">
            <div className="form-row">
              <div className="form-group">
                <label className="form-label">Courier Service Provider</label>
                <input
                  type="text"
                  className="form-input"
                  required
                  placeholder="e.g. FedEx / BlueDart / DHL"
                  value={shipForm.courier_name}
                  onChange={(e) => setShipForm({ ...shipForm, courier_name: e.target.value })}
                />
              </div>
              <div className="form-group">
                <label className="form-label">Tracking Shipment Reference #</label>
                <input
                  type="text"
                  className="form-input"
                  required
                  placeholder="e.g. 78945612345"
                  value={shipForm.tracking_number}
                  onChange={(e) => setShipForm({ ...shipForm, tracking_number: e.target.value })}
                />
              </div>
            </div>
            <button type="submit" className="btn btn-primary">Mark as Dispatched</button>
          </form>
        </Modal>
      )}
    </div>
  );
};
export default DispatchView;
