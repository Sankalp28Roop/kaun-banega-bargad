-- Add DELETE policy for users on practice_sessions table
CREATE POLICY "Users can delete their own sessions"
ON public.practice_sessions
FOR DELETE
TO authenticated
USING (auth.uid() = user_id);