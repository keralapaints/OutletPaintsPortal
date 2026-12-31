import { useId } from 'react';
import { cx } from '../../utils/format.js';

/**
 * A labelled form control. Pass the control as a function child to receive the id:
 *   <Field label="Name">{(id) => <input id={id} className="input" />}</Field>
 */
export default function Field({ label, hint, error, className, children }) {
  const id = useId();
  return (
    <div className={cx('field', className)}>
      <label className="field__label" htmlFor={id}>
        {label}
      </label>
      {children(id)}
      {error ? <p className="field__error">{error}</p> : hint ? <p className="field__hint">{hint}</p> : null}
    </div>
  );
}
