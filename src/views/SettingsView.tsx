import React, { useState } from 'react';
import { getSupabaseConfig, saveSupabaseConfig } from '../supabase';
import { Copy, Check, RefreshCw, Terminal, AlertCircle } from 'lucide-react';

const SQL_SCHEMA_SCRIPT = `-- ===========================================================================
-- Jewellery Manufacturing ERP - Complete Supabase Database Setup Script
-- Paste and Run this script in your Supabase SQL Editor:
-- (Supabase Dashboard -> SQL Editor -> New Query -> Paste & Run)
-- ===========================================================================

-- 1. DROP EXISTING TABLES IF NEEDED
DROP TABLE IF EXISTS public.approvals CASCADE;
DROP TABLE IF EXISTS public.packing_dispatch CASCADE;
DROP TABLE IF EXISTS public.rework_logs CASCADE;
DROP TABLE IF EXISTS public.quality_inspections CASCADE;
DROP TABLE IF EXISTS public.material_transactions CASCADE;
DROP TABLE IF EXISTS public.materials CASCADE;
DROP TABLE IF EXISTS public.production_jobs CASCADE;
DROP TABLE IF EXISTS public.order_items CASCADE;
DROP TABLE IF EXISTS public.orders CASCADE;
DROP TABLE IF EXISTS public.products CASCADE;
DROP TABLE IF EXISTS public.suppliers CASCADE;
DROP TABLE IF EXISTS public.customers CASCADE;
DROP TABLE IF EXISTS public.profiles CASCADE;
DROP TABLE IF EXISTS public.workflow_steps CASCADE;
DROP TABLE IF EXISTS public.workflows CASCADE;
DROP TABLE IF EXISTS public.statuses CASCADE;
DROP TABLE IF EXISTS public.departments CASCADE;
DROP TABLE IF EXISTS public.categories CASCADE;

-- 2. CREATE EXTENSIONS & TABLES
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

CREATE TABLE public.categories (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(100) NOT NULL UNIQUE,
    description TEXT,
    dynamic_fields_schema JSONB DEFAULT '[]'::jsonb NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

CREATE TABLE public.departments (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(100) NOT NULL UNIQUE,
    code VARCHAR(10) NOT NULL UNIQUE,
    description TEXT,
    sequence_order INT NOT NULL DEFAULT 0,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

CREATE TABLE public.statuses (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(100) NOT NULL,
    entity_type VARCHAR(50) NOT NULL,
    color_code VARCHAR(20) DEFAULT '#4A5568',
    description TEXT,
    is_terminal BOOLEAN DEFAULT false NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
    UNIQUE(name, entity_type)
);

CREATE TABLE public.workflows (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(100) NOT NULL UNIQUE,
    description TEXT,
    is_active BOOLEAN DEFAULT true NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

CREATE TABLE public.workflow_steps (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    workflow_id UUID REFERENCES public.workflows(id) ON DELETE CASCADE NOT NULL,
    department_id UUID REFERENCES public.departments(id) ON DELETE RESTRICT NOT NULL,
    step_number INT NOT NULL,
    requires_approval BOOLEAN DEFAULT false NOT NULL,
    estimated_duration_hours NUMERIC(5,2) DEFAULT 1.0,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
    UNIQUE(workflow_id, step_number)
);

CREATE TABLE public.profiles (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(255) NOT NULL,
    email VARCHAR(255) NOT NULL UNIQUE,
    role VARCHAR(50) DEFAULT 'employee' NOT NULL,
    department_id UUID REFERENCES public.departments(id) ON DELETE SET NULL,
    status VARCHAR(20) DEFAULT 'active' NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

CREATE TABLE public.customers (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(255) NOT NULL,
    email VARCHAR(255),
    phone VARCHAR(50) NOT NULL,
    address TEXT,
    design_preferences TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

CREATE TABLE public.suppliers (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(255) NOT NULL,
    contact_person VARCHAR(255),
    email VARCHAR(255),
    phone VARCHAR(50),
    address TEXT,
    material_categories TEXT[],
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

CREATE TABLE public.products (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    sku VARCHAR(100) UNIQUE,
    name VARCHAR(255) NOT NULL,
    category_id UUID REFERENCES public.categories(id) ON DELETE RESTRICT NOT NULL,
    workflow_id UUID REFERENCES public.workflows(id) ON DELETE SET NULL,
    description TEXT,
    design_image_url TEXT,
    cad_file_url TEXT,
    specifications JSONB DEFAULT '{}'::jsonb NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

CREATE TABLE public.orders (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    order_number VARCHAR(100) UNIQUE NOT NULL,
    customer_id UUID REFERENCES public.customers(id) ON DELETE RESTRICT NOT NULL,
    order_date DATE DEFAULT CURRENT_DATE NOT NULL,
    target_delivery_date DATE,
    status_id UUID REFERENCES public.statuses(id),
    total_amount NUMERIC(12,2) DEFAULT 0.00 NOT NULL,
    notes TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

CREATE TABLE public.order_items (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    order_id UUID REFERENCES public.orders(id) ON DELETE CASCADE NOT NULL,
    product_id UUID REFERENCES public.products(id) ON DELETE RESTRICT NOT NULL,
    quantity INT DEFAULT 1 NOT NULL CHECK (quantity > 0),
    custom_specifications JSONB DEFAULT '{}'::jsonb NOT NULL,
    status_id UUID REFERENCES public.statuses(id),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

CREATE TABLE public.production_jobs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    order_item_id UUID REFERENCES public.order_items(id) ON DELETE CASCADE NOT NULL,
    workflow_step_id UUID REFERENCES public.workflow_steps(id) ON DELETE RESTRICT NOT NULL,
    department_id UUID REFERENCES public.departments(id) ON DELETE RESTRICT NOT NULL,
    assigned_employee_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
    status VARCHAR(50) DEFAULT 'pending' NOT NULL,
    start_time TIMESTAMP WITH TIME ZONE,
    completion_time TIMESTAMP WITH TIME ZONE,
    duration_seconds INT DEFAULT 0 NOT NULL,
    notes TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

CREATE TABLE public.materials (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    sku VARCHAR(100) UNIQUE,
    name VARCHAR(255) NOT NULL,
    category VARCHAR(100) NOT NULL,
    stock_quantity NUMERIC(12,3) DEFAULT 0.000 NOT NULL,
    reorder_level NUMERIC(12,3) DEFAULT 0.000 NOT NULL,
    unit VARCHAR(20) NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

CREATE TABLE public.material_transactions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    material_id UUID REFERENCES public.materials(id) ON DELETE RESTRICT NOT NULL,
    transaction_type VARCHAR(50) NOT NULL,
    quantity NUMERIC(12,3) NOT NULL,
    reference_id UUID,
    reference_type VARCHAR(50),
    created_by UUID REFERENCES public.profiles(id),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

CREATE TABLE public.quality_inspections (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    production_job_id UUID REFERENCES public.production_jobs(id) ON DELETE CASCADE NOT NULL,
    inspector_id UUID REFERENCES public.profiles(id),
    result VARCHAR(50) NOT NULL,
    defects_identified JSONB DEFAULT '[]'::jsonb NOT NULL,
    remarks TEXT,
    image_url TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

CREATE TABLE public.rework_logs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    production_job_id UUID REFERENCES public.production_jobs(id) ON DELETE CASCADE NOT NULL,
    reason TEXT NOT NULL,
    instructions TEXT,
    resolved BOOLEAN DEFAULT false NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

CREATE TABLE public.packing_dispatch (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    order_id UUID REFERENCES public.orders(id) ON DELETE CASCADE NOT NULL,
    packing_status VARCHAR(50) DEFAULT 'pending' NOT NULL,
    packaging_details TEXT,
    courier_name VARCHAR(100),
    tracking_number VARCHAR(100),
    delivery_status VARCHAR(50) DEFAULT 'in_transit' NOT NULL,
    dispatch_date DATE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

CREATE TABLE public.approvals (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    entity_type VARCHAR(50) NOT NULL,
    entity_id UUID NOT NULL,
    requested_by UUID REFERENCES public.profiles(id),
    approved_by UUID REFERENCES public.profiles(id),
    status VARCHAR(50) DEFAULT 'pending' NOT NULL,
    remarks TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 3. ROW LEVEL SECURITY & OPEN READ ACCESS
ALTER TABLE public.categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.departments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.statuses ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.workflows ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.workflow_steps ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.customers ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.suppliers ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.products ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.order_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.production_jobs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.materials ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.material_transactions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.quality_inspections ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.rework_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.packing_dispatch ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.approvals ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Allow All Categories" ON public.categories FOR ALL USING (true);
CREATE POLICY "Allow All Departments" ON public.departments FOR ALL USING (true);
CREATE POLICY "Allow All Statuses" ON public.statuses FOR ALL USING (true);
CREATE POLICY "Allow All Workflows" ON public.workflows FOR ALL USING (true);
CREATE POLICY "Allow All Workflow Steps" ON public.workflow_steps FOR ALL USING (true);
CREATE POLICY "Allow All Profiles" ON public.profiles FOR ALL USING (true);
CREATE POLICY "Allow All Customers" ON public.customers FOR ALL USING (true);
CREATE POLICY "Allow All Suppliers" ON public.suppliers FOR ALL USING (true);
CREATE POLICY "Allow All Products" ON public.products FOR ALL USING (true);
CREATE POLICY "Allow All Orders" ON public.orders FOR ALL USING (true);
CREATE POLICY "Allow All Order Items" ON public.order_items FOR ALL USING (true);
CREATE POLICY "Allow All Production Jobs" ON public.production_jobs FOR ALL USING (true);
CREATE POLICY "Allow All Materials" ON public.materials FOR ALL USING (true);
CREATE POLICY "Allow All Material Transactions" ON public.material_transactions FOR ALL USING (true);
CREATE POLICY "Allow All Quality Inspections" ON public.quality_inspections FOR ALL USING (true);
CREATE POLICY "Allow All Rework Logs" ON public.rework_logs FOR ALL USING (true);
CREATE POLICY "Allow All Packing Dispatch" ON public.packing_dispatch FOR ALL USING (true);
CREATE POLICY "Allow All Approvals" ON public.approvals FOR ALL USING (true);

-- 4. DEFAULT SEED DATA
INSERT INTO public.departments (id, name, code, description, sequence_order) VALUES
('d1111111-1111-1111-1111-111111111111', 'Designing', 'DESIGN', 'CAD & visual patterns', 1),
('d2222222-2222-2222-2222-222222222222', 'Material Allocation', 'ALLOC', 'Raw component distribution', 2),
('d3333333-3333-3333-3333-333333333333', 'Stone Setting', 'STONE', 'Embedding stones and crystals', 3),
('d4444444-4444-4444-4444-444444444444', 'Threading', 'THREAD', 'Bead and pearl stringing', 4),
('d5555555-5555-5555-5555-555555555555', 'Polishing', 'POLISH', 'High luster metal buffing', 5),
('d6666666-6666-6666-6666-666666666666', 'Plating & Gilding', 'PLATE', '1 Gram Gold plating coating', 6),
('d7777777-7777-7777-7777-777777777777', 'Quality Control', 'QC', 'Defect audit and verification', 7),
('d8888888-8888-8888-8888-888888888888', 'Packing & Boxing', 'PACK', 'Final box packaging', 8),
('d9999999-9999-9999-9999-999999999999', 'Dispatch', 'DISPATCH', 'Shipment and tracking handover', 9)
ON CONFLICT (id) DO NOTHING;

INSERT INTO public.categories (id, name, description, dynamic_fields_schema) VALUES
('c1111111-1111-1111-1111-111111111111', '1 Gram Gold Ring', 'Gold plated base rings', '[{"name": "ring_size", "type": "number", "label": "Ring Size (US)", "required": true}, {"name": "base_metal", "type": "select", "label": "Base Metal", "options": ["Brass", "Copper"], "required": true}]'::jsonb),
('c2222222-2222-2222-2222-222222222222', 'Pearl Necklace', 'Hand-threaded freshwater pearl necklaces', '[{"name": "necklace_length_inch", "type": "number", "label": "Length (Inches)", "required": true}, {"name": "pearl_grade", "type": "select", "label": "Pearl Grade", "options": ["AAA", "AA", "A"], "required": true}]'::jsonb)
ON CONFLICT (id) DO NOTHING;

INSERT INTO public.workflows (id, name, description, is_active) VALUES
('f1111111-1111-1111-1111-111111111111', 'Standard Gold Ring Process', 'Complete pipeline for gold plated rings', true),
('f2222222-2222-2222-2222-222222222222', 'Pearl Necklaces Threading Process', 'Pipeline for threaded pearl necklaces', true)
ON CONFLICT (id) DO NOTHING;

INSERT INTO public.workflow_steps (id, workflow_id, department_id, step_number, requires_approval, estimated_duration_hours) VALUES
(gen_random_uuid(), 'f1111111-1111-1111-1111-111111111111', 'd1111111-1111-1111-1111-111111111111', 1, true, 2.0),
(gen_random_uuid(), 'f1111111-1111-1111-1111-111111111111', 'd2222222-2222-2222-2222-222222222222', 2, false, 1.0),
(gen_random_uuid(), 'f1111111-1111-1111-1111-111111111111', 'd3333333-3333-3333-3333-333333333333', 3, false, 4.0),
(gen_random_uuid(), 'f1111111-1111-1111-1111-111111111111', 'd5555555-5555-5555-5555-555555555555', 4, false, 2.0),
(gen_random_uuid(), 'f1111111-1111-1111-1111-111111111111', 'd6666666-6666-6666-6666-666666666666', 5, true, 3.0),
(gen_random_uuid(), 'f1111111-1111-1111-1111-111111111111', 'd7777777-7777-7777-7777-777777777777', 6, false, 1.0),
(gen_random_uuid(), 'f1111111-1111-1111-1111-111111111111', 'd8888888-8888-8888-8888-888888888888', 7, false, 1.0),
(gen_random_uuid(), 'f1111111-1111-1111-1111-111111111111', 'd9999999-9999-9999-9999-999999999999', 8, true, 1.0),

(gen_random_uuid(), 'f2222222-2222-2222-2222-222222222222', 'd1111111-1111-1111-1111-111111111111', 1, false, 1.0),
(gen_random_uuid(), 'f2222222-2222-2222-2222-222222222222', 'd2222222-2222-2222-2222-222222222222', 2, false, 1.0),
(gen_random_uuid(), 'f2222222-2222-2222-2222-222222222222', 'd4444444-4444-4444-4444-444444444444', 3, false, 5.0),
(gen_random_uuid(), 'f2222222-2222-2222-2222-222222222222', 'd7777777-7777-7777-7777-777777777777', 4, false, 1.0),
(gen_random_uuid(), 'f2222222-2222-2222-2222-222222222222', 'd8888888-8888-8888-8888-888888888888', 5, false, 1.0),
(gen_random_uuid(), 'f2222222-2222-2222-2222-222222222222', 'd9999999-9999-9999-9999-999999999999', 6, true, 1.0)
ON CONFLICT DO NOTHING;

INSERT INTO public.statuses (id, name, entity_type, color_code, is_terminal) VALUES
(gen_random_uuid(), 'Draft', 'order', '#6b7280', false),
(gen_random_uuid(), 'In Production', 'order', '#6366f1', false),
(gen_random_uuid(), 'Delivered', 'order', '#10b981', true),
(gen_random_uuid(), 'Cancelled', 'order', '#ef4444', true)
ON CONFLICT (name, entity_type) DO NOTHING;

INSERT INTO public.materials (id, sku, name, category, stock_quantity, reorder_level, unit) VALUES
(gen_random_uuid(), 'MAT-BRS-BASE', 'Brass Alloy Ring Base', 'Metal', 450.000, 50.000, 'pieces'),
(gen_random_uuid(), 'MAT-GLD-CHEM', '1 Gram Gold Plating Compound', 'Metal', 12.500, 2.000, 'grams'),
(gen_random_uuid(), 'MAT-CZ-STONE', 'CZ Stones 1.5mm', 'Stone', 5000.000, 500.000, 'pieces'),
(gen_random_uuid(), 'MAT-PRL-AAA', 'Freshwater Pearls 6mm', 'Stone', 1200.000, 200.000, 'pieces')
ON CONFLICT (sku) DO NOTHING;

INSERT INTO public.products (id, sku, name, category_id, workflow_id, description, design_image_url, cad_file_url, specifications) VALUES
('e1111111-1111-1111-1111-111111111111', 'RNG-GLD-001', 'Royal CZ Diamond Ring', 'c1111111-1111-1111-1111-111111111111', 'f1111111-1111-1111-1111-111111111111', 'Brass base ring plated with 1 Gram gold and CZ stones', 'https://images.unsplash.com/photo-1605100804763-247f67b3557e?auto=format&fit=crop&q=80&w=400', 'royal_cz_ring.cad', '{"ring_size": 7, "base_metal": "Brass"}'::jsonb),
('e2222222-2222-2222-2222-222222222222', 'NKL-PRL-002', 'Classic White Pearl Choker', 'c2222222-2222-2222-2222-222222222222', 'f2222222-2222-2222-2222-222222222222', 'AAA Freshwater pearl necklace hand-threaded', 'https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?auto=format&fit=crop&q=80&w=400', 'pearl_choker.cad', '{"necklace_length_inch": 16, "pearl_grade": "AAA"}'::jsonb)
ON CONFLICT (sku) DO NOTHING;
`;

export const SettingsView: React.FC = () => {
  const currentConfig = getSupabaseConfig();
  const [url, setUrl] = useState(currentConfig.url);
  const [key, setKey] = useState(currentConfig.key);
  const [useReal, setUseReal] = useState(currentConfig.useReal);
  const [savedMessage, setSavedMessage] = useState('');
  const [copied, setCopied] = useState(false);
  const [showSql, setShowSql] = useState(false);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    saveSupabaseConfig(url, key, useReal);
    setSavedMessage('Configuration updated! Reloading application...');
  };

  const handleReturnToSandbox = () => {
    saveSupabaseConfig(url, key, false);
    setSavedMessage('Switched back to Local Sandbox Mode! Reloading...');
  };

  const copySqlToClipboard = () => {
    navigator.clipboard.writeText(SQL_SCHEMA_SCRIPT);
    setCopied(true);
    setTimeout(() => setCopied(false), 3000);
  };

  return (
    <div className="flex-column gap-20">
      {/* DB Connection Panel */}
      <div className="glass-panel">
        <div className="panel-title">
          <h2>Database Connection Settings</h2>
          <span className={`badge ${currentConfig.useReal ? 'badge-success' : 'badge-warning'}`}>
            {currentConfig.useReal ? 'Connected to Supabase' : 'Offline Sandbox Mode'}
          </span>
        </div>

        <p className="mb-20" style={{ fontSize: '14px', lineHeight: '1.6' }}>
          By default, the Jewellery Manufacturing ERP operates in an <strong>Offline Sandbox Mode</strong>. 
          All transactions, categories, and production logs are kept in browser memory (LocalStorage) so the app is instantly usable. 
          To connect to your live production database, paste your Supabase keys below.
        </p>

        {currentConfig.useReal && (
          <div style={{
            backgroundColor: 'var(--color-warning-glow)',
            border: '1px solid var(--color-warning)',
            padding: '16px',
            borderRadius: '8px',
            marginBottom: '20px'
          }} className="flex-column gap-10">
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontWeight: '700', color: 'var(--color-warning)' }}>
              <AlertCircle size={18} /> Getting "404 Table Not Found" Errors?
            </div>
            <div style={{ fontSize: '13px', lineHeight: '1.5' }}>
              If you see 404 errors in your browser console, it means your Supabase project is connected, but the <strong>database tables have not been created yet</strong>.
            </div>
            <div style={{ display: 'flex', gap: '10px', marginTop: '6px' }}>
              <button className="btn btn-primary btn-sm" onClick={copySqlToClipboard}>
                {copied ? <Check size={14} /> : <Copy size={14} />} {copied ? 'SQL Script Copied!' : 'Copy SQL Schema Script'}
              </button>
              <button className="btn btn-secondary btn-sm" onClick={handleReturnToSandbox}>
                <RefreshCw size={14} /> Switch Back to Local Sandbox Mode
              </button>
            </div>
          </div>
        )}

        <form onSubmit={handleSave} className="flex-column gap-20">
          <div className="form-group">
            <label className="form-label" htmlFor="db-url">Supabase Project URL</label>
            <input
              id="db-url"
              type="url"
              className="form-input"
              placeholder="https://fmjqkqxjmjkacozdqykt.supabase.co"
              value={url}
              onChange={(e) => setUrl(e.target.value)}
            />
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="db-key">Supabase Anon Key</label>
            <input
              id="db-key"
              type="password"
              className="form-input"
              placeholder="eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
              value={key}
              onChange={(e) => setKey(e.target.value)}
            />
          </div>

          <div className="form-group flex-row" style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <input
              id="db-use-real"
              type="checkbox"
              style={{ width: '20px', height: '20px', cursor: 'pointer' }}
              checked={useReal}
              onChange={(e) => setUseReal(e.target.checked)}
            />
            <label className="form-label" htmlFor="db-use-real" style={{ cursor: 'pointer' }}>
              Enable Connection to Live Supabase DB
            </label>
          </div>

          {savedMessage && <div style={{ color: 'var(--color-success)', fontWeight: '600', fontSize: '14px' }}>{savedMessage}</div>}

          <div style={{ display: 'flex', gap: '12px' }}>
            <button type="submit" className="btn btn-primary">
              Save & Apply Settings
            </button>
            {currentConfig.useReal && (
              <button type="button" className="btn btn-secondary" onClick={handleReturnToSandbox}>
                Return to Local Sandbox Mode
              </button>
            )}
          </div>
        </form>
      </div>

      {/* Supabase SQL Initialization Guide */}
      <div className="glass-panel">
        <div className="panel-title">
          <h3>How to Initialize Supabase Database Tables</h3>
          <button className="btn btn-secondary btn-sm" onClick={() => setShowSql(!showSql)}>
            <Terminal size={14} /> {showSql ? 'Hide SQL Code' : 'View SQL Code Box'}
          </button>
        </div>

        <div style={{ fontSize: '14px', lineHeight: '1.6' }} className="flex-column gap-10">
          <div>Follow these 4 simple steps to populate your Supabase database:</div>
          <ol style={{ paddingLeft: '20px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
            <li>Open your Supabase Project Dashboard at <a href="https://supabase.com/dashboard" target="_blank" rel="noreferrer" style={{ textDecoration: 'underline', color: 'var(--color-primary)' }}>https://supabase.com/dashboard</a>.</li>
            <li>On the left sidebar, click <strong>SQL Editor</strong> &rarr; <strong>New Query</strong>.</li>
            <li>Click the button below to copy the full database setup script, paste it into the editor, and click <strong>Run</strong>.</li>
            <li>Return to this page, check <strong>Enable Connection to Live Supabase DB</strong>, and click <strong>Save & Apply Settings</strong>.</li>
          </ol>

          <div style={{ marginTop: '10px' }}>
            <button className="btn btn-primary btn-sm" onClick={copySqlToClipboard}>
              {copied ? <Check size={14} /> : <Copy size={14} />} {copied ? 'SQL Script Copied!' : 'Copy 1-Click SQL Schema Script'}
            </button>
          </div>

          {showSql && (
            <div style={{ marginTop: '16px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', backgroundColor: 'var(--bg-tertiary)', padding: '8px 12px', borderTopLeftRadius: '6px', borderTopRightRadius: '6px', border: '1px solid var(--border-color)', borderBottom: 'none' }}>
                <span style={{ fontSize: '12px', fontFamily: 'var(--font-mono)', fontWeight: '600' }}>schema.sql</span>
                <button className="btn btn-secondary btn-sm" onClick={copySqlToClipboard} style={{ padding: '2px 8px', fontSize: '11px' }}>
                  Copy
                </button>
              </div>
              <pre style={{
                backgroundColor: 'var(--bg-primary)',
                color: 'var(--text-primary)',
                padding: '16px',
                borderBottomLeftRadius: '6px',
                borderBottomRightRadius: '6px',
                border: '1px solid var(--border-color)',
                fontSize: '12px',
                maxHeight: '350px',
                overflowY: 'auto',
                fontFamily: 'var(--font-mono)'
              }}>
                {SQL_SCHEMA_SCRIPT}
              </pre>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
export default SettingsView;
