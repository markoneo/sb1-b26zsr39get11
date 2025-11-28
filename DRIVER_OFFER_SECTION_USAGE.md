# DriverOfferSection Component - Usage Guide

## Overview
The `DriverOfferSection` component is a professional price input component for the driver dashboard that displays real-time platform fee calculations.

## Features
- Clean, modern design with Tailwind CSS
- Real-time calculation of 20% platform fee
- Shows exactly how much the driver will receive
- Responsive design for mobile and desktop
- Smooth animations when calculation appears
- Euro (€) currency format
- Accessible and user-friendly

## Installation

The component is already created at:
```
src/components/Driver/DriverOfferSection.tsx
```

## Basic Usage

### 1. Import the component

```tsx
import DriverOfferSection from './DriverOfferSection';
```

### 2. Add state to track the price

```tsx
const [offerPrice, setOfferPrice] = useState('');
```

### 3. Use the component in your JSX

```tsx
<DriverOfferSection
  value={offerPrice}
  onChange={setOfferPrice}
/>
```

## Complete Example

Here's a complete example of integrating it into a form:

```tsx
import React, { useState } from 'react';
import DriverOfferSection from './DriverOfferSection';

const MyDriverForm = () => {
  const [offerPrice, setOfferPrice] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    const price = parseFloat(offerPrice);
    if (price <= 0) {
      alert('Please enter a valid offer price');
      return;
    }

    const platformFee = price * 0.20;
    const driverReceives = price - platformFee;

    console.log('Offer Price:', price);
    console.log('Platform Fee:', platformFee);
    console.log('Driver Receives:', driverReceives);

    // Submit your offer here...
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <DriverOfferSection
        value={offerPrice}
        onChange={setOfferPrice}
        className="mb-6"
      />

      <button
        type="submit"
        className="w-full bg-blue-600 text-white py-3 px-4 rounded-lg font-semibold hover:bg-blue-700 transition-colors"
      >
        Submit Offer
      </button>
    </form>
  );
};

export default MyDriverForm;
```

## Integration with AvailableRequests Component

To integrate this into the existing `AvailableRequests.tsx` component:

1. Import the component at the top:
```tsx
import DriverOfferSection from './DriverOfferSection';
```

2. Find the existing offer modal where drivers enter their price (around line 460)

3. Replace the existing price input section with:
```tsx
<DriverOfferSection
  value={offerData.price}
  onChange={(value) => setOfferData(prev => ({ ...prev, price: value }))}
/>
```

## Props

| Prop | Type | Required | Description |
|------|------|----------|-------------|
| `value` | `string` | Yes | The current price value |
| `onChange` | `(value: string) => void` | Yes | Callback when price changes |
| `className` | `string` | No | Additional CSS classes for the container |

## Calculation Logic

- **Platform Fee**: 20% of the offer price
- **Driver Receives**: Offer price minus platform fee

Example:
- Offer Price: €100
- Platform Fee (20%): €20
- Driver Receives: €80

## Styling Customization

The component uses Tailwind CSS classes. You can customize the appearance by:

1. **Adding custom classes via the className prop:**
```tsx
<DriverOfferSection
  value={offerPrice}
  onChange={setOfferPrice}
  className="max-w-md mx-auto"
/>
```

2. **Modifying the component directly** to change colors, sizes, or layout

## Accessibility

- Proper label for screen readers
- Clear focus states
- Semantic HTML structure
- Helper text for clarity

## Browser Support

Works in all modern browsers that support:
- CSS Grid and Flexbox
- CSS Animations
- ES6+ JavaScript

## Notes

- The calculation box only appears when the price is greater than 0
- Input accepts decimals (e.g., 99.50)
- Minimum value is 0
- All calculations display with 2 decimal places
