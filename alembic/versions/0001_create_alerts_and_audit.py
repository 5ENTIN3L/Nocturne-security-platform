"""create alerts and audits tables

Revision ID: 0001_create_alerts_and_audit
Revises: 
Create Date: 2025-10-30 00:00:00.000000

"""
from alembic import op
import sqlalchemy as sa

# revision identifiers, used by Alembic.
revision = '0001_create_alerts_and_audit'
down_revision = None
branch_labels = None
depends_on = None

def upgrade():
    op.create_table(
        'alerts',
        sa.Column('id', sa.Integer(), primary_key=True),
        sa.Column('description', sa.Text(), nullable=False),
        sa.Column('severity', sa.String(length=32), nullable=False),
        sa.Column('source_ip', sa.String(length=45), nullable=True),
        sa.Column('destination_ip', sa.String(length=45), nullable=True),
        sa.Column('timestamp', sa.DateTime(timezone=True), server_default=sa.text('now()'), nullable=False),
        sa.Column('alert_type', sa.String(length=64), nullable=True),
        sa.Column('handled', sa.Boolean(), nullable=False, server_default=sa.text('false')),
        sa.Column('score', sa.Float(), nullable=True),
    )
    op.create_index(op.f('ix_alerts_timestamp'), 'alerts', ['timestamp'])
    op.create_index(op.f('ix_alerts_severity'), 'alerts', ['severity'])

    op.create_table(
        'audits',
        sa.Column('id', sa.Integer(), primary_key=True),
        sa.Column('alert_id', sa.Integer(), sa.ForeignKey('alerts.id', ondelete='CASCADE'), nullable=True),
        sa.Column('actor', sa.String(length=128), nullable=False),
        sa.Column('action', sa.String(length=64), nullable=False),
        sa.Column('note', sa.Text(), nullable=True),
        sa.Column('ai_explanation', sa.Text(), nullable=True),
        sa.Column('payload', sa.JSON(), nullable=True),
        sa.Column('created_at', sa.DateTime(timezone=True), server_default=sa.text('now()'), nullable=False),
    )
    op.create_index(op.f('ix_audits_alert_id'), 'audits', ['alert_id'])

def downgrade():
    op.drop_index(op.f('ix_audits_alert_id'), table_name='audits')
    op.drop_table('audits')
    op.drop_index(op.f('ix_alerts_severity'), table_name='alerts')
    op.drop_index(op.f('ix_alerts_timestamp'), table_name='alerts')
    op.drop_table('alerts')