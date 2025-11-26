-- 1. Add Role and User_ID to Employees table
ALTER TABLE employees 
ADD COLUMN IF NOT EXISTS role text DEFAULT 'Employee' CHECK (role IN ('Employee', 'HR', 'Admin')),
ADD COLUMN IF NOT EXISTS user_id uuid REFERENCES auth.users(id);

-- 2. Function to handle new user signup
CREATE OR REPLACE FUNCTION public.handle_new_user() 
RETURNS trigger AS $$
BEGIN
  -- Check if an employee with this email already exists
  IF EXISTS (SELECT 1 FROM public.employees WHERE email = new.email) THEN
    -- Link the existing employee to the new auth user
    UPDATE public.employees 
    SET user_id = new.id,
        -- Update role if provided in metadata, otherwise keep existing
        role = COALESCE(new.raw_user_meta_data->>'role', role)
    WHERE email = new.email;
  ELSE
    -- Create a new employee record
    INSERT INTO public.employees (
      id,
      user_id, 
      email, 
      first_name, 
      last_name, 
      role,
      job_title,
      salary,
      department_id
    )
    VALUES (
      uuid_generate_v4(),
      new.id, 
      new.email, 
      COALESCE(new.raw_user_meta_data->>'first_name', 'New'), 
      COALESCE(new.raw_user_meta_data->>'last_name', 'User'), 
      COALESCE(new.raw_user_meta_data->>'role', 'Employee'),
      'Pending Assignment',
      0,
      (SELECT id FROM departments LIMIT 1) -- Assign to first department as fallback
    );
  END IF;
  RETURN new;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- 3. Trigger to call the function on new user creation
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE PROCEDURE public.handle_new_user();

-- 4. Enable Row Level Security (RLS)
ALTER TABLE employees ENABLE ROW LEVEL SECURITY;

-- 5. Policies
-- Employees can view their own profile
CREATE POLICY "Employees can view own profile" 
ON employees FOR SELECT 
USING (auth.uid() = user_id);

-- HR and Admin can view all profiles
CREATE POLICY "HR and Admin can view all profiles" 
ON employees FOR ALL 
USING (
  EXISTS (
    SELECT 1 FROM employees 
    WHERE user_id = auth.uid() 
    AND role IN ('HR', 'Admin')
  )
);
