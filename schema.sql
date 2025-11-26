-- Enable UUID extension
create extension if not exists "uuid-ossp";

-- 1. Departments Table
create table if not exists departments (
  id uuid primary key default uuid_generate_v4(),
  name text not null unique,
  location text not null,
  budget numeric(12, 2) default 0.00,
  created_at timestamp with time zone default now()
);

-- 2. Employees Table
create table if not exists employees (
  id uuid primary key default uuid_generate_v4(),
  first_name text not null,
  last_name text not null,
  email text unique not null,
  phone text,
  department_id uuid references departments(id) on delete set null,
  job_title text not null,
  hire_date date default current_date,
  salary numeric(10, 2) not null check (salary > 0),
  status text default 'Active' check (status in ('Active', 'On Leave', 'Terminated')),
  created_at timestamp with time zone default now()
);

-- 3. Payroll Table
create table if not exists payroll (
  id uuid primary key default uuid_generate_v4(),
  employee_id uuid references employees(id) on delete cascade,
  pay_date date not null,
  base_salary numeric(10, 2) not null,
  bonus numeric(10, 2) default 0.00,
  deductions numeric(10, 2) default 0.00,
  net_pay numeric(10, 2) generated always as (base_salary + bonus - deductions) stored,
  created_at timestamp with time zone default now()
);

-- 4. Views

-- View: Employee Details with Department Name
create or replace view v_employee_details as
select 
  e.id,
  e.first_name,
  e.last_name,
  e.email,
  e.phone,
  e.job_title,
  e.salary,
  e.status,
  e.hire_date,
  d.name as department_name,
  d.location as department_location
from employees e
left join departments d on e.department_id = d.id;

-- View: Department Statistics
create or replace view v_department_stats as
select 
  d.id,
  d.name,
  d.location,
  d.budget,
  count(e.id) as employee_count,
  coalesce(avg(e.salary), 0) as average_salary,
  coalesce(sum(e.salary), 0) as total_salary_expense
from departments d
left join employees e on d.id = e.department_id and e.status = 'Active'
group by d.id, d.name, d.location, d.budget;

-- 5. Stored Procedures

-- Function: Process Payroll for all active employees
create or replace function process_payroll(p_pay_date date)
returns void as $$
begin
  insert into payroll (employee_id, pay_date, base_salary, bonus, deductions)
  select 
    id, 
    p_pay_date, 
    salary / 12, -- Assuming monthly pay
    0, -- Default bonus
    0  -- Default deductions
  from employees
  where status = 'Active';
end;
$$ language plpgsql;

-- 6. Seed Data (Optional - for testing)
insert into departments (name, location, budget) values
('Engineering', 'New York', 500000),
('HR', 'London', 150000),
('Sales', 'San Francisco', 300000),
('Marketing', 'Austin', 200000)
on conflict (name) do nothing;

-- Insert dummy employees only if table is empty to avoid duplicates on re-run
do $$
declare
  dept_eng uuid;
  dept_hr uuid;
  dept_sales uuid;
begin
  select id into dept_eng from departments where name = 'Engineering';
  select id into dept_hr from departments where name = 'HR';
  select id into dept_sales from departments where name = 'Sales';

  if not exists (select 1 from employees) then
    insert into employees (first_name, last_name, email, phone, department_id, job_title, salary, status) values
    ('John', 'Doe', 'john.doe@company.com', '+1-555-0101', dept_eng, 'Senior Engineer', 120000, 'Active'),
    ('Jane', 'Smith', 'jane.smith@company.com', '+1-555-0102', dept_hr, 'HR Manager', 85000, 'Active'),
    ('Alice', 'Johnson', 'alice.johnson@company.com', '+1-555-0103', dept_eng, 'Junior Developer', 75000, 'Active'),
    ('Bob', 'Williams', 'bob.williams@company.com', '+1-555-0104', dept_sales, 'Sales Director', 95000, 'Active'),
    ('Carol', 'Brown', 'carol.brown@company.com', '+1-555-0105', dept_eng, 'Tech Lead', 135000, 'Active');
  end if;
end $$;
