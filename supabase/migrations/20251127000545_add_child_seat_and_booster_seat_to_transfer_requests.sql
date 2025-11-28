/*
  # Add Child Seat and Booster Seat Fields to Transfer Requests

  1. Changes
    - Add `child_seat` boolean column to `transfer_requests` table (default: false)
    - Add `booster_seat` boolean column to `transfer_requests` table (default: false)
    - Add `special_notes` text column to `transfer_requests` table for additional information
    - Add `flight_number` text column to `transfer_requests` table for airport transfers

  2. Purpose
    - Allow clients to request child seats or booster seats
    - Enable drivers to see these special requirements when viewing transfer requests
*/

-- Add child_seat column
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'transfer_requests' AND column_name = 'child_seat'
  ) THEN
    ALTER TABLE transfer_requests ADD COLUMN child_seat boolean DEFAULT false;
  END IF;
END $$;

-- Add booster_seat column
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'transfer_requests' AND column_name = 'booster_seat'
  ) THEN
    ALTER TABLE transfer_requests ADD COLUMN booster_seat boolean DEFAULT false;
  END IF;
END $$;

-- Add special_notes column
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'transfer_requests' AND column_name = 'special_notes'
  ) THEN
    ALTER TABLE transfer_requests ADD COLUMN special_notes text;
  END IF;
END $$;

-- Add flight_number column
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'transfer_requests' AND column_name = 'flight_number'
  ) THEN
    ALTER TABLE transfer_requests ADD COLUMN flight_number text;
  END IF;
END $$;