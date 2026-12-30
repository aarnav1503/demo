import { useState } from 'react';
import { UploadCloud, FileCheck2, ShieldAlert } from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { useToast } from '../../context/ToastContext';
import { Modal } from '../common/UI';
import { validateRxForm } from '../../utils/validation';

export function RxUploadModal() {
  const { isRxModalOpen, closeRxModal, rxModalProduct, submitPrescription, user } = useStore();
  const { pushToast } = useToast();

  const [form, setForm] = useState({
    patientName: user?.name || '',
    prescriberName: '',
    licenseNumber: '',
    fileName: '',
    notes: '',
  });
  const [errors, setErrors] = useState({});

  const handleFile = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 10 * 1024 * 1024) {
      setErrors((prev) => ({ ...prev, fileName: 'File must be under 10 MB.' }));
      return;
    }
    setForm((prev) => ({ ...prev, fileName: file.name }));
    setErrors((prev) => ({ ...prev, fileName: '' }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const errs = validateRxForm(form);
    if (Object.keys(errs).length > 0) {
      setErrors(errs);
      return;
    }
    const created = submitPrescription({
      ...form,
      linkedProductIds: rxModalProduct ? [rxModalProduct.id] : [],
    });
    pushToast(`Prescription ${created.id} submitted for pharmacist review.`, 'rx');
    setForm({
      patientName: user?.name || '',
      prescriberName: '',
      licenseNumber: '',
      fileName: '',
      notes: '',
    });
    setErrors({});
    closeRxModal();
  };

  return (
    <Modal
      open={isRxModalOpen}
      onClose={closeRxModal}
      title="Upload Prescription"
      subtitle={
        rxModalProduct
          ? `Required to verify and dispense ${rxModalProduct.name} (${rxModalProduct.strength}).`
          : 'Licensed pharmacists review uploaded prescriptions within 20 minutes.'
      }
      footer={
        <>
          <button type="button" className="btn btn-outline" onClick={closeRxModal}>
            Cancel
          </button>
          <button type="submit" form="rx-upload-form" className="btn btn-rx">
            Submit for Verification
          </button>
        </>
      }
    >
      <div
        className="cart-rx-notice"
        style={{ marginBottom: '1.25rem' }}
      >
        <ShieldAlert size={18} style={{ flexShrink: 0, marginTop: 1 }} />
        <span>
          Prescription-only medicines are held safely in your queue and will not ship until a licensed pharmacist verifies your document.
        </span>
      </div>

      <form id="rx-upload-form" onSubmit={handleSubmit} noValidate style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
        <div className="field">
          <label className="field-label" htmlFor="rx-patient">Patient Full Name</label>
          <input
            id="rx-patient"
            type="text"
            className={`input ${errors.patientName ? 'input--error' : ''}`}
            value={form.patientName}
            onChange={(e) => {
              setForm((prev) => ({ ...prev, patientName: e.target.value }));
              setErrors((prev) => ({ ...prev, patientName: '' }));
            }}
            placeholder="e.g., Maya Lin"
          />
          {errors.patientName && <span className="field-error">{errors.patientName}</span>}
        </div>

        <div className="form-grid-2">
          <div className="field">
            <label className="field-label" htmlFor="rx-doc">Prescribing Physician</label>
            <input
              id="rx-doc"
              type="text"
              className={`input ${errors.prescriberName ? 'input--error' : ''}`}
              value={form.prescriberName}
              onChange={(e) => {
                setForm((prev) => ({ ...prev, prescriberName: e.target.value }));
                setErrors((prev) => ({ ...prev, prescriberName: '' }));
              }}
              placeholder="Dr. Julian Mercer"
            />
            {errors.prescriberName && <span className="field-error">{errors.prescriberName}</span>}
          </div>

          <div className="field">
            <label className="field-label" htmlFor="rx-npi">NPI / License Ref</label>
            <input
              id="rx-npi"
              type="text"
              className={`input font-mono ${errors.licenseNumber ? 'input--error' : ''}`}
              value={form.licenseNumber}
              onChange={(e) => {
                setForm((prev) => ({ ...prev, licenseNumber: e.target.value }));
                setErrors((prev) => ({ ...prev, licenseNumber: '' }));
              }}
              placeholder="NPI-48291044"
            />
            {errors.licenseNumber && <span className="field-error">{errors.licenseNumber}</span>}
          </div>
        </div>

        <div className="field">
          <span className="field-label">Prescription Document (PDF, JPG, or PNG)</span>
          <label className={`dropzone ${form.fileName ? 'dropzone--filled' : ''}`}>
            <input
              type="file"
              accept=".pdf,.jpg,.jpeg,.png"
              onChange={handleFile}
              className="sr-only"
            />
            {form.fileName ? (
              <>
                <FileCheck2 size={24} className="text-success" />
                <strong style={{ fontSize: '0.92rem' }}>{form.fileName}</strong>
                <span className="field-hint">Click to replace document</span>
              </>
            ) : (
              <>
                <UploadCloud size={26} className="text-muted" />
                <strong style={{ fontSize: '0.92rem' }}>Select prescription scan or PDF</strong>
                <span className="field-hint">Ensure physician signature, date, and dosage are legible (max 10 MB)</span>
              </>
            )}
          </label>
          {errors.fileName && <span className="field-error">{errors.fileName}</span>}
        </div>

        <div className="field">
          <label className="field-label" htmlFor="rx-notes">Notes for Pharmacist (Optional)</label>
          <textarea
            id="rx-notes"
            className="textarea"
            style={{ minHeight: 80 }}
            value={form.notes}
            onChange={(e) => setForm((prev) => ({ ...prev, notes: e.target.value }))}
            placeholder="Allergies, preferred brand/generic, or refill instructions..."
          />
        </div>
      </form>
    </Modal>
  );
}
