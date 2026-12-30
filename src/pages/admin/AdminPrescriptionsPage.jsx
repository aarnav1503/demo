import { useState } from 'react';
import { CheckCircle2, AlertTriangle, FileText } from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { useToast } from '../../context/ToastContext';
import { AnimatedPage } from '../../components/common/AnimatedPage';
import { StatusPill } from '../../components/common/StatusPill';
import { Modal } from '../../components/common/UI';
import { formatDate } from '../../utils/format';

export function AdminPrescriptionsPage() {
  const { prescriptions, updatePrescriptionStatus } = useStore();
  const { pushToast } = useToast();

  const [filter, setFilter] = useState('all');
  const [selectedRx, setSelectedRx] = useState(null);
  const [note, setNote] = useState('');

  const rows = prescriptions.filter((rx) => (filter === 'all' ? true : rx.status === filter));

  const openReview = (rx) => {
    setSelectedRx(rx);
    setNote(rx.pharmacistNote || '');
  };

  const applyDecision = (status) => {
    if (!selectedRx) return;
    updatePrescriptionStatus(selectedRx.id, status, note);
    pushToast(`Prescription ${selectedRx.id} marked ${status.replace('_', ' ')}.`, status === 'verified' ? 'success' : 'rx');
    setSelectedRx(null);
  };

  return (
    <AnimatedPage>
      <div className="admin-page-head">
        <div>
          <h1>Prescription Verification Queue</h1>
          <p>Review uploaded physician prescriptions, record pharmacist notes, and authorize order release.</p>
        </div>
      </div>

      <section className="admin-card">
        <div className="admin-toolbar">
          <div className="flex-center flex-wrap" style={{ gap: '0.45rem' }}>
            {[
              { id: 'all', label: `All (${prescriptions.length})` },
              { id: 'pending', label: 'Pending' },
              { id: 'under_review', label: 'Under Review' },
              { id: 'action_required', label: 'Action Required' },
              { id: 'verified', label: 'Verified' },
            ].map((f) => (
              <button
                key={f.id}
                type="button"
                className={`filter-chip ${filter === f.id ? 'filter-chip--active' : ''}`}
                onClick={() => setFilter(f.id)}
              >
                {f.label}
              </button>
            ))}
          </div>
        </div>

        <div className="table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>Rx ID</th>
                <th>Patient</th>
                <th>Prescriber &amp; NPI</th>
                <th>Document</th>
                <th>Uploaded</th>
                <th>Status</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((rx) => (
                <tr key={rx.id}>
                  <td className="font-mono" style={{ fontWeight: 600 }}>{rx.id}</td>
                  <td>{rx.patientName}</td>
                  <td>
                    <div style={{ fontWeight: 550 }}>{rx.prescriberName}</div>
                    <div className="font-mono text-muted" style={{ fontSize: '0.72rem' }}>{rx.licenseNumber}</div>
                  </td>
                  <td>
                    <span className="flex-center font-mono" style={{ gap: '0.35rem', fontSize: '0.78rem' }}>
                      <FileText size={14} className="text-muted" /> {rx.fileName}
                    </span>
                  </td>
                  <td className="font-mono" style={{ fontSize: '0.8rem' }}>{formatDate(rx.uploadedAt)}</td>
                  <td><StatusPill status={rx.status} /></td>
                  <td>
                    <button type="button" className="btn btn-outline btn-sm" onClick={() => openReview(rx)}>
                      Review
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <Modal
        open={Boolean(selectedRx)}
        onClose={() => setSelectedRx(null)}
        title={selectedRx ? `Verify ${selectedRx.id}` : ''}
        subtitle={selectedRx ? `Patient: ${selectedRx.patientName} · ${selectedRx.prescriberName}` : ''}
        footer={
          <>
            <button type="button" className="btn btn-outline" onClick={() => applyDecision('action_required')}>
              <AlertTriangle size={15} /> Request Clearer Copy
            </button>
            <button type="button" className="btn btn-primary" onClick={() => applyDecision('verified')}>
              <CheckCircle2 size={15} /> Approve &amp; Release Order
            </button>
          </>
        }
      >
        {selectedRx && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <div className="pdp-clinical-box" style={{ marginTop: 0 }}>
              <div>
                <div className="pdp-clinical-item__label">Prescriber Ref</div>
                <div className="pdp-clinical-item__val font-mono">{selectedRx.licenseNumber}</div>
              </div>
              <div>
                <div className="pdp-clinical-item__label">Document File</div>
                <div className="pdp-clinical-item__val font-mono">{selectedRx.fileName}</div>
              </div>
              <div>
                <div className="pdp-clinical-item__label">Current Status</div>
                <div className="mt-2"><StatusPill status={selectedRx.status} /></div>
              </div>
              <div>
                <div className="pdp-clinical-item__label">Rx Valid Until</div>
                <div className="pdp-clinical-item__val font-mono">{formatDate(selectedRx.expiresAt)}</div>
              </div>
            </div>

            <div className="field">
              <label className="field-label" htmlFor="pharm-note">Pharmacist Clinical Note</label>
              <textarea
                id="pharm-note"
                className="textarea"
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder="Document dosage verification, interaction checks, or reason for hold..."
              />
            </div>
          </div>
        )}
      </Modal>
    </AnimatedPage>
  );
}
