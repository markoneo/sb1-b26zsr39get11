# DriverOfferSection Component - Visual Preview

## Component Structure

```
┌─────────────────────────────────────────────────────────────┐
│  DriverOfferSection Component                               │
│  ┌───────────────────────────────────────────────────────┐  │
│  │                                                       │  │
│  │  Your offer price (€) *                              │  │
│  │  ┌────────────────────────────────────────────────┐  │  │
│  │  │  €  |  Enter amount...                         │  │  │
│  │  └────────────────────────────────────────────────┘  │  │
│  │                                                       │  │
│  │  ℹ️ GetTransferOffer charges a 20% platform fee     │  │
│  │     from your offer price.                           │  │
│  │                                                       │  │
│  └───────────────────────────────────────────────────────┘  │
│                                                              │
│  ┌─── Calculation Box (appears when price > 0) ──────────┐  │
│  │                                                        │  │
│  │  EARNINGS BREAKDOWN                                    │  │
│  │                                                        │  │
│  │  ↓ Platform fee (20%)           -€20.00              │  │
│  │  ────────────────────────────────────────────────     │  │
│  │  ↑ You will receive              €80.00              │  │
│  │     (highlighted in green)                             │  │
│  │                                                        │  │
│  │  From your €100.00 offer                              │  │
│  └────────────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────────┘
```

## Example States

### State 1: Empty Input
```
┌──────────────────────────────────┐
│ Your offer price (€) *           │
│ ┌──────────────────────────────┐ │
│ │ €  |  0.00                   │ │
│ └──────────────────────────────┘ │
│                                  │
│ ℹ️ GetTransferOffer charges a   │
│    20% platform fee from your    │
│    offer price.                  │
└──────────────────────────────────┘

(No calculation box shown)
```

### State 2: With Price (€150)
```
┌──────────────────────────────────┐
│ Your offer price (€) *           │
│ ┌──────────────────────────────┐ │
│ │ €  |  150                    │ │
│ └──────────────────────────────┘ │
│                                  │
│ ℹ️ GetTransferOffer charges a   │
│    20% platform fee from your    │
│    offer price.                  │
└──────────────────────────────────┘

┌──────────────────────────────────┐
│ EARNINGS BREAKDOWN               │
│                                  │
│ ↓ Platform fee (20%)   -€30.00 │
│ ─────────────────────────────── │
│ ↑ You will receive     €120.00 │
│   [Green highlighted box]       │
│                                  │
│ From your €150.00 offer         │
└──────────────────────────────────┘
```

## Color Scheme

- **Card**: White background, gray border, subtle shadow
- **Input**: Large, clean with Euro icon on the left
- **Helper Text**: Blue info icon, gray text
- **Calculation Box**: Gray background (bg-gray-50)
- **Platform Fee**: Red color (negative amount)
- **You Receive**: Green background, bold text (positive amount)

## Responsive Behavior

- **Desktop**: Full width of container, larger text
- **Mobile**: Stacks nicely, readable font sizes
- **Touch-friendly**: Large input field for easy tapping

## Animation

When the calculation box appears, it smoothly fades in with a subtle upward motion (0.3s ease-out).

## Integration Example in AvailableRequests.tsx

Replace lines 461-475 (the existing price input) with:

```tsx
import DriverOfferSection from './DriverOfferSection';

// In the modal JSX:
<DriverOfferSection
  value={offerData.price}
  onChange={(value) => setOfferData(prev => ({ ...prev, price: value }))}
/>
```

This maintains the same state structure while providing a much better UX with the fee breakdown.
