"""Initial migration - create users, transactions, and future_sips tables

Revision ID: 001
Revises: 
Create Date: 2026-02-01 11:38:00.000000

"""
from alembic import op
import sqlalchemy as sa
from sqlalchemy.dialects.postgresql import UUID

# revision identifiers, used by Alembic.
revision = '001'
down_revision = None
branch_labels = None
depends_on = None


def upgrade() -> None:
    # Create users table
    op.create_table(
        'users',
        sa.Column('id', UUID(as_uuid=True), primary_key=True),
        sa.Column('email', sa.String(), nullable=False),
        sa.Column('username', sa.String(), nullable=False),
        sa.Column('hashed_password', sa.String(), nullable=False),
        sa.Column('created_at', sa.DateTime(), nullable=True),
        sa.UniqueConstraint('email'),
        sa.UniqueConstraint('username')
    )
    op.create_index('ix_users_email', 'users', ['email'])
    op.create_index('ix_users_username', 'users', ['username'])
    
    # Create transactions table
    op.create_table(
        'transactions',
        sa.Column('id', UUID(as_uuid=True), primary_key=True),
        sa.Column('user_id', UUID(as_uuid=True), nullable=False),
        sa.Column('fund_name', sa.String(), nullable=False),
        sa.Column('date', sa.Date(), nullable=False),
        sa.Column('amount', sa.Numeric(10, 2), nullable=False),
        sa.Column('nav', sa.Numeric(10, 4), nullable=False),
        sa.Column('units', sa.Numeric(10, 4), nullable=False),
        sa.Column('source', sa.String(), nullable=True),
        sa.Column('status', sa.String(), nullable=True),
        sa.Column('created_at', sa.DateTime(), nullable=True),
        sa.ForeignKeyConstraint(['user_id'], ['users.id'], ondelete='CASCADE')
    )
    op.create_index('ix_transactions_fund_name', 'transactions', ['fund_name'])
    op.create_index('ix_transactions_date', 'transactions', ['date'])
    
    # Create future_sips table
    op.create_table(
        'future_sips',
        sa.Column('id', UUID(as_uuid=True), primary_key=True),
        sa.Column('user_id', UUID(as_uuid=True), nullable=False),
        sa.Column('fund_name', sa.String(), nullable=False),
        sa.Column('planned_date', sa.Date(), nullable=False),
        sa.Column('planned_amount', sa.Numeric(10, 2), nullable=False),
        sa.ForeignKeyConstraint(['user_id'], ['users.id'], ondelete='CASCADE')
    )
    op.create_index('ix_future_sips_planned_date', 'future_sips', ['planned_date'])


def downgrade() -> None:
    op.drop_index('ix_future_sips_planned_date', 'future_sips')
    op.drop_table('future_sips')
    
    op.drop_index('ix_transactions_date', 'transactions')
    op.drop_index('ix_transactions_fund_name', 'transactions')
    op.drop_table('transactions')
    
    op.drop_index('ix_users_username', 'users')
    op.drop_index('ix_users_email', 'users')
    op.drop_table('users')
