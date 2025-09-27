export default function CheckboxSwitch({
  label,
  checked,
  onChange,
}: {
  label: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
}) {
  return (
    <div className="form-check form-switch mb-5">
      <input
        className="form-check-input me-2"
        type="checkbox"
        checked={checked}
        onChange={(e) => onChange(e.target.checked)}
      />
      <label className="fs-6 text-muted">{label}</label>
    </div>
  );
}
