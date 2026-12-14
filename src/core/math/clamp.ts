export function clamp(value: number, min: number, max: number): number {
    // Reject NaN to prevent invalid values from propagating
    // through subsequent calculations.
    if (Number.isNaN(value) || Number.isNaN(min) || Number.isNaN(max)) {
        throw new RangeError('Input cannot be NaN');
    }
    // Reject invalid ranges instead of silently swapping the bounds.
    if (min > max) {
        throw new RangeError('Minimum cannot be greater than maximum');
    }
    if (value < min) {
        return min;
    }
    if (value > max) {
        return max;
    }

    return value;
}
