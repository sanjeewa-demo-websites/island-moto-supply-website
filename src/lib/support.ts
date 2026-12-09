// Sample business settings. Replace with the merchant's approved policy and contact channels at launch.
export const deliveryPolicy = {
  localDistricts: ["Colombo", "Gampaha"],
  localFeeLkr: 350,
  otherFeeLkr: 550,
  pickupFeeLkr: 0,
  localEstimate: "1–2 working days",
  otherEstimate: "2–5 working days",
};

export const exchangePolicy = {
  requestWindowDays: 7,
};

export const enquiryTopics = [
  { value: "product", label: "Product, size or compatibility" },
  { value: "order", label: "Order or delivery" },
  { value: "returns", label: "Returns and exchanges" },
  { value: "visit", label: "Store visit or pickup" },
  { value: "other", label: "Other enquiry" },
] as const;

export type EnquiryForm = {
  name: string;
  email: string;
  topic: string;
  message: string;
};
export type EnquiryErrors = Partial<Record<keyof EnquiryForm, string>>;

export const emptyEnquiry: EnquiryForm = { name: "", email: "", topic: "", message: "" };

export const enquiryLimits: Record<keyof EnquiryForm, number> = {
  name: 100,
  email: 150,
  topic: 30,
  message: 1500,
};

export function validateEnquiry(input: unknown): { values: EnquiryForm; errors: EnquiryErrors } {
  const raw = input && typeof input === "object" ? input as Record<string, unknown> : {};
  const values = { ...emptyEnquiry };
  const errors: EnquiryErrors = {};
  for (const key of Object.keys(enquiryLimits) as (keyof EnquiryForm)[]) {
    const value = raw[key];
    if (typeof value === "string") {
      values[key] = value.trim();
      if (value.length > enquiryLimits[key]) errors[key] = "This value is too long.";
    }
  }
  if (values.name.length < 2) errors.name = "Enter your name.";
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email)) errors.email = "Enter a valid email address.";
  if (!enquiryTopics.some((topic) => topic.value === values.topic)) errors.topic = "Choose an enquiry topic.";
  if (values.message.length < 10) errors.message = "Enter a message of at least 10 characters.";
  return { values, errors };
}
