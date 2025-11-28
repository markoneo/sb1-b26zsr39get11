/*
  # Add Vehicle Extras Feature

  1. Changes
    - Add extras columns to `vehicles` table for amenities and services
    - Each extra is a boolean field that defaults to false
  
  2. Extras Added
    - `extra_water` - Complimentary bottle of water
    - `extra_wifi` - WiFi available in vehicle
    - `extra_english_speaking` - English-speaking driver
    - `extra_phone_charger` - Phone charger available
    - `extra_pet_friendly` - Pet-friendly vehicle
    - `extra_meet_greet` - Airport meet and greet service
*/

-- Add vehicle extras columns
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'vehicles' AND column_name = 'extra_water'
  ) THEN
    ALTER TABLE vehicles ADD COLUMN extra_water boolean DEFAULT false;
  END IF;
END $$;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'vehicles' AND column_name = 'extra_wifi'
  ) THEN
    ALTER TABLE vehicles ADD COLUMN extra_wifi boolean DEFAULT false;
  END IF;
END $$;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'vehicles' AND column_name = 'extra_english_speaking'
  ) THEN
    ALTER TABLE vehicles ADD COLUMN extra_english_speaking boolean DEFAULT false;
  END IF;
END $$;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'vehicles' AND column_name = 'extra_phone_charger'
  ) THEN
    ALTER TABLE vehicles ADD COLUMN extra_phone_charger boolean DEFAULT false;
  END IF;
END $$;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'vehicles' AND column_name = 'extra_pet_friendly'
  ) THEN
    ALTER TABLE vehicles ADD COLUMN extra_pet_friendly boolean DEFAULT false;
  END IF;
END $$;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'vehicles' AND column_name = 'extra_meet_greet'
  ) THEN
    ALTER TABLE vehicles ADD COLUMN extra_meet_greet boolean DEFAULT false;
  END IF;
END $$;