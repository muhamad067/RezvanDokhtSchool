export function normalizeNationalId(value: string) {
  return value
    .replace(/[۰-۹]/g, (digit) => String('۰۱۲۳۴۵۶۷۸۹'.indexOf(digit)))
    .replace(/[٠-٩]/g, (digit) => String('٠١٢٣٤٥٦٧٨٩'.indexOf(digit)))
    .replace(/\s/g, '')
}

export function isValidIranianNationalId(value: string) {
  const nationalId = normalizeNationalId(value)
  if (!/^\d{10}$/.test(nationalId) || /^([0-9])\1{9}$/.test(nationalId)) return false
  const checkDigit = Number(nationalId[9])
  const weightedSum = nationalId.slice(0, 9).split('').reduce((sum, digit, index) => sum + Number(digit) * (10 - index), 0)
  const remainder = weightedSum % 11
  return (remainder < 2 ? remainder : 11 - remainder) === checkDigit
}
