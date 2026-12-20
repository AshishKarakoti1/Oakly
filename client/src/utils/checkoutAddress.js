export const states = [
  "Andaman and Nicobar Islands", "Andhra Pradesh", "Arunachal Pradesh", "Assam",
  "Bihar", "Chandigarh", "Chhattisgarh", "Dadra and Nagar Haveli and Daman and Diu",
  "Delhi", "Goa", "Gujarat", "Haryana", "Himachal Pradesh", "Jammu and Kashmir",
  "Jharkhand", "Karnataka", "Kerala", "Ladakh", "Lakshadweep", "Madhya Pradesh",
  "Maharashtra", "Manipur", "Meghalaya", "Mizoram", "Nagaland", "Odisha",
  "Puducherry", "Punjab", "Rajasthan", "Sikkim", "Tamil Nadu", "Telangana",
  "Tripura", "Uttar Pradesh", "Uttarakhand", "West Bengal",
];

const limits = { fullName: 160, mobile: 24, building: 160, locality: 160, landmark: 120, city: 80 };
const labels = {
  fullName: "your full name", mobile: "your mobile number", building: "your house or building",
  locality: "your street or locality", city: "your city", pinCode: "your PIN code",
};

export function validateAddress(fields) {
  const address = { country: "India" };
  const errors = {};
  for (const name of ["fullName", "mobile", "building", "locality", "landmark", "city", "state", "pinCode"]) {
    const value = String(fields[name] ?? "").trim();
    address[name] = value;
    if (name === "state") {
      if (!states.includes(value)) errors.state = "Select a state or union territory.";
    } else if (!value && name !== "landmark") {
      errors[name] = "Enter " + labels[name] + ".";
    } else if ([...value].some((char) => char.charCodeAt(0) < 32 || char.charCodeAt(0) === 127)) {
      errors[name] = "Remove control characters.";
    } else if (limits[name] && value.length > limits[name]) {
      errors[name] = "Use at most " + limits[name] + " characters.";
    } else if (name === "mobile") {
      address.mobile = value.replace(/[ -]/g, "").replace(/^\+91/, "");
      if (!/^[6-9]\d{9}$/.test(address.mobile)) errors.mobile = "Enter a 10-digit Indian mobile number.";
    } else if (name === "pinCode" && !/^[1-9]\d{5}$/.test(value)) {
      errors.pinCode = "Enter a six-digit PIN that starts with 1–9.";
    }
  }
  return { address, errors };
}
