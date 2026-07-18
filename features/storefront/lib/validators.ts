const ALGERIAN_MOBILE = /^(?:\+213|0)(5|6|7)\d{8}$/;

export function normalizeAlgerianPhone(value: string): string {
  const digits = value.replace(/\D/g, "");

  if (digits.startsWith("213") && digits.length === 12) {
    return `0${digits.slice(3)}`;
  }

  if (digits.startsWith("0") && digits.length === 10) {
    return digits;
  }

  if (digits.length === 9 && /^(5|6|7)/.test(digits)) {
    return `0${digits}`;
  }

  return digits;
}

export function isValidAlgerianPhone(value: string): boolean {
  const normalized = normalizeAlgerianPhone(value.trim());
  return ALGERIAN_MOBILE.test(normalized) || /^0(5|6|7)\d{8}$/.test(normalized);
}

export type OrderFormValidationErrors = {
  customerName?: string;
  phone?: string;
  province?: string;
  municipality?: string;
  variant?: string;
};

export type OrderFormValues = {
  customerName: string;
  phone: string;
  province: string;
  municipality: string;
  selectedOptions: Record<string, string>;
  quantity: number;
};

export function validateOrderForm(
  values: OrderFormValues,
  requiresVariant: boolean,
): OrderFormValidationErrors {
  const errors: OrderFormValidationErrors = {};

  if (!values.customerName.trim()) {
    errors.customerName = "required";
  }

  if (!values.phone.trim()) {
    errors.phone = "required";
  } else if (!isValidAlgerianPhone(values.phone)) {
    errors.phone = "invalid";
  }

  if (!values.province) {
    errors.province = "required";
  }

  if (!values.municipality) {
    errors.municipality = "required";
  }

  if (requiresVariant) {
    const hasAllOptions = Object.values(values.selectedOptions).every(
      (v) => v.trim().length > 0,
    );
    if (!hasAllOptions || Object.keys(values.selectedOptions).length === 0) {
      errors.variant = "required";
    }
  }

  return errors;
}

export function hasValidationErrors(
  errors: OrderFormValidationErrors,
): boolean {
  return Object.keys(errors).length > 0;
}
