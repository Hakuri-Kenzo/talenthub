import { useId, useState } from "react";

export type Errors<T> = Partial<Record<keyof T, string>>;

export const isEmail = (value: string) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value.trim());
export const isPhone = (value: string) => /^[+()\d\s.-]{7,20}$/.test(value.trim()) && value.replace(/\D/g, "").length >= 7;

/** Form state with validation on submit, then live re-validation while fixing. */
export function useForm<T extends object>(initial: T, validate: (values: T) => Errors<T>) {
  const [values, setValues] = useState(initial);
  const [errors, setErrors] = useState<Errors<T>>({});
  const [attempted, setAttempted] = useState(false);
  const [busy, setBusy] = useState(false);
  const [failure, setFailure] = useState("");
  const prefix = useId();

  function set<K extends keyof T>(key: K, value: T[K]) {
    const next = { ...values, [key]: value };
    setValues(next);
    if (attempted) setErrors(validate(next));
  }

  function field<K extends keyof T>(key: K) {
    const id = `${prefix}-${String(key)}`;
    return {
      id,
      name: String(key),
      error: errors[key],
      control: {
        id,
        name: String(key),
        "aria-invalid": errors[key] ? (true as const) : undefined,
        "aria-describedby": errors[key] ? `${id}-error` : undefined,
      },
    };
  }

  function submit(onValid: (values: T) => Promise<void> | void) {
    return async (event: React.FormEvent<HTMLFormElement>) => {
      event.preventDefault();
      const { elements } = event.currentTarget;
      if (busy) return;
      setAttempted(true);
      setFailure("");
      const found = validate(values);
      setErrors(found);
      const firstInvalid = Object.keys(found)[0];
      if (firstInvalid) {
        const el = elements.namedItem(firstInvalid);
        if (el instanceof HTMLElement) el.focus();
        return;
      }
      setBusy(true);
      try {
        await onValid(values);
      } catch (cause) {
        setFailure(cause instanceof Error ? cause.message : "That did not go through. Try again.");
      } finally {
        setBusy(false);
      }
    };
  }

  function reset(next: T = initial) {
    setValues(next);
    setErrors({});
    setAttempted(false);
    setFailure("");
  }

  return { values, set, field, submit, reset, errors, busy, failure };
}
