# Create Database Script for SIP Tracker

## Option 1: Using psql Command Line

```bash
# Connect to PostgreSQL as postgres user
psql -U postgres

# In psql, run:
CREATE DATABASE siptracker_db;

# Grant privileges (if needed)
GRANT ALL PRIVILEGES ON DATABASE siptracker_db TO postgres;

# Exit psql
\q
```

## Option 2: Using pgAdmin

1. Open pgAdmin
2. Connect to your PostgreSQL server
3. Right-click on "Databases"
4. Select "Create" → "Database..."
5. Enter database name: `siptracker_db`
6. Click "Save"

## Option 3: Using SQL Query in any PostgreSQL client

```sql
CREATE DATABASE siptracker_db
    WITH 
    OWNER = postgres
    ENCODING = 'UTF8'
    CONNECTION LIMIT = -1;
```

## After Creating the Database

Run the migrations to create all tables:

```bash
# Make sure you're in the backend directory with virtual environment activated
cd backend
# Activate virtual environment (if not already activated)
sip\Scripts\activate

# Run migrations
alembic upgrade head
```

This will create the following tables in the `siptracker_db` database:
- `users` - User accounts
- `transactions` - SIP transactions
- `future_sips` - Planned future investments
- `alembic_version` - Migration tracking
