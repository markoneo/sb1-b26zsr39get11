/*
  # Add Admin Delete Policy for Transfer Requests

  1. Changes
    - Add DELETE policy for admins to delete transfer requests
    - Allows admins to manage inappropriate or problematic requests
  
  2. Security
    - Only users with role 'admin' can delete requests
    - Uses auth.uid() for authentication check
*/

CREATE POLICY "Admins can delete any transfer request"
  ON transfer_requests FOR DELETE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
      AND profiles.role = 'admin'
    )
  );
